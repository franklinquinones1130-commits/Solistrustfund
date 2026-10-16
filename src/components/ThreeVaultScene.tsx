import React, { useEffect, useRef, useState } from "react";
import * as THREE from "three";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import {
  Box,
  Camera,
  ChevronDown,
  ChevronUp,
  Eye,
  Layers,
  Maximize2,
  Minimize2,
  RotateCcw,
  Sliders,
  Volume2,
  VolumeX,
} from "lucide-react";

// Pre-allocated module-scope scratch objects (Zero GC in requestAnimationFrame)
const _desiredCamPos = new THREE.Vector3();
const _currentLookAt = new THREE.Vector3(0, 2.2, 0);
const _targetLookAt = new THREE.Vector3(0, 2.2, 0);
const _dummyMatrix = new THREE.Matrix4();
const _dummyPos = new THREE.Vector3();
const _dummyQuat = new THREE.Quaternion();
const _dummyScale = new THREE.Vector3();
const _tempColor = new THREE.Color();

type CameraPreset = "overview" | "helix" | "crown" | "aerial";
type FinishPreset = "sovereignGold" | "platinumVault" | "cobaltBio";

interface ThreeVaultSceneProps {
  isFullBleed?: boolean;
  onToggleFullBleed?: () => void;
}

class HelixCurve extends THREE.Curve<THREE.Vector3> {
  private strandOffset: number;
  constructor(strandOffset: number) {
    super();
    this.strandOffset = strandOffset;
  }
  override getPoint(t: number, optionalTarget = new THREE.Vector3()): THREE.Vector3 {
    const turns = 3.5;
    const angle = t * Math.PI * 2 * turns + this.strandOffset;
    const radius = 0.85;
    const y = 0.9 + t * 3.1;
    return optionalTarget.set(
      Math.cos(angle) * radius,
      y,
      Math.sin(angle) * radius
    );
  }
}

function createProceduralDialTexture(maxAnisotropy: number): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 1024;
  canvas.height = 1024;
  const ctx = canvas.getContext("2d")!;

  ctx.fillStyle = "#0b101d";
  ctx.fillRect(0, 0, 1024, 1024);

  const cx = 512;
  const cy = 512;

  // Concentric calibration rings
  ctx.strokeStyle = "#f59e0b";
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.arc(cx, cy, 460, 0, Math.PI * 2);
  ctx.stroke();

  ctx.strokeStyle = "#65cbf3";
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(cx, cy, 380, 0, Math.PI * 2);
  ctx.stroke();

  // Chapter tick marks
  for (let i = 0; i < 72; i++) {
    const angle = (i / 72) * Math.PI * 2;
    const isMajor = i % 6 === 0;
    const rInner = isMajor ? 410 : 435;
    const rOuter = 455;
    ctx.strokeStyle = isMajor ? "#fbbf24" : "#64748b";
    ctx.lineWidth = isMajor ? 4 : 2;
    ctx.beginPath();
    ctx.moveTo(cx + Math.cos(angle) * rInner, cy + Math.sin(angle) * rInner);
    ctx.lineTo(cx + Math.cos(angle) * rOuter, cy + Math.sin(angle) * rOuter);
    ctx.stroke();
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = maxAnisotropy;
  texture.needsUpdate = true;
  return texture;
}

function createContactShadowTexture(): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext("2d")!;

  const grad = ctx.createRadialGradient(256, 256, 20, 256, 256, 250);
  grad.addColorStop(0, "rgba(0, 0, 0, 0.85)");
  grad.addColorStop(0.55, "rgba(0, 0, 0, 0.35)");
  grad.addColorStop(1, "rgba(0, 0, 0, 0.0)");

  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 512, 512);

  const texture = new THREE.CanvasTexture(canvas);
  texture.needsUpdate = true;
  return texture;
}

function playFeedbackTone(enabled: boolean, freq = 520) {
  if (!enabled) return;
  try {
    const AudioCtx = window.AudioContext || (window as any).webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = "sine";
    osc.frequency.setValueAtTime(freq, ctx.currentTime);
    gain.gain.setValueAtTime(0.04, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 0.12);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + 0.12);
    setTimeout(() => ctx.close().catch(() => {}), 200);
  } catch {
    // Ignore audio context block
  }
}

export const ThreeVaultScene: React.FC<ThreeVaultSceneProps> = ({
  isFullBleed = false,
  onToggleFullBleed,
}) => {
  const canvasMountRef = useRef<HTMLDivElement | null>(null);

  // UI Control states
  const [dockCollapsed, setDockCollapsed] = useState(false);
  const [explodedFactor, setExplodedFactor] = useState(0);
  const [rotationSpeed, setRotationSpeed] = useState(1.0);
  const [cameraPreset, setCameraPreset] = useState<CameraPreset>("overview");
  const [finishPreset, setFinishPreset] = useState<FinishPreset>("sovereignGold");
  const [audioEnabled, setAudioEnabled] = useState(false);
  const [selectedPartName, setSelectedPartName] = useState<string>(
    "Solis Sovereign Vault & AlphaFold Biomolecular Core"
  );

  // Mutable ref state shared with the 60fps WebGL loop (never tears down canvas)
  const simStateRef = useRef({
    exploded: 0,
    speed: 1.0,
    preset: "overview" as CameraPreset,
    finish: "sovereignGold" as FinishPreset,
    sphericalTheta: 0.65,
    sphericalPhi: 1.15,
    sphericalRadius: 9.2,
    isDragging: false,
    prevPointerX: 0,
    prevPointerY: 0,
  });

  useEffect(() => {
    simStateRef.current.exploded = explodedFactor;
  }, [explodedFactor]);

  useEffect(() => {
    simStateRef.current.speed = rotationSpeed;
  }, [rotationSpeed]);

  useEffect(() => {
    simStateRef.current.preset = cameraPreset;
    if (cameraPreset === "overview") {
      simStateRef.current.sphericalRadius = 9.2;
      simStateRef.current.sphericalPhi = 1.15;
      _targetLookAt.set(0, 2.2, 0);
    } else if (cameraPreset === "helix") {
      simStateRef.current.sphericalRadius = 4.8;
      simStateRef.current.sphericalPhi = 1.32;
      _targetLookAt.set(0, 2.5, 0);
    } else if (cameraPreset === "crown") {
      simStateRef.current.sphericalRadius = 5.4;
      simStateRef.current.sphericalPhi = 0.95;
      _targetLookAt.set(0, 4.4, 0);
    } else if (cameraPreset === "aerial") {
      simStateRef.current.sphericalRadius = 10.5;
      simStateRef.current.sphericalPhi = 0.42;
      _targetLookAt.set(0, 1.8, 0);
    }
  }, [cameraPreset]);

  const materialsRef = useRef<{
    primaryMetal?: THREE.MeshPhysicalMaterial;
    secondaryMetal?: THREE.MeshStandardMaterial;
  }>({});

  useEffect(() => {
    simStateRef.current.finish = finishPreset;
    const { primaryMetal, secondaryMetal } = materialsRef.current;
    if (!primaryMetal || !secondaryMetal) return;

    if (finishPreset === "sovereignGold") {
      primaryMetal.color.setHex(0xf59e0b);
      secondaryMetal.color.setHex(0x94a3b8);
    } else if (finishPreset === "platinumVault") {
      primaryMetal.color.setHex(0xe2e8f0);
      secondaryMetal.color.setHex(0x475569);
    } else if (finishPreset === "cobaltBio") {
      primaryMetal.color.setHex(0x0053d6);
      secondaryMetal.color.setHex(0x65cbf3);
    }
  }, [finishPreset]);

  useEffect(() => {
    const container = canvasMountRef.current;
    if (!container) return;

    const isHeadless =
      navigator.webdriver || /HeadlessChrome/i.test(navigator.userAgent);

    const width = container.clientWidth || window.innerWidth;
    const height = container.clientHeight || 640;

    const scene = new THREE.Scene();
    const horizonColor = 0x090d16;
    scene.background = new THREE.Color(horizonColor);
    scene.fog = new THREE.FogExp2(horizonColor, 0.026);

    const camera = new THREE.PerspectiveCamera(45, width / height, 0.1, 120);
    camera.position.set(5.5, 4.2, 7.2);

    const renderer = new THREE.WebGLRenderer({
      antialias: true,
      powerPreference: "high-performance",
    });
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.12;
    renderer.setPixelRatio(
      isHeadless ? 1 : Math.min(window.devicePixelRatio, 2)
    );
    renderer.setSize(width, height);
    renderer.shadowMap.enabled = !isHeadless;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;

    container.innerHTML = "";
    container.appendChild(renderer.domElement);

    // 1. Studio Environment Map via RoomEnvironment + PMREMGenerator
    const pmremGenerator = new THREE.PMREMGenerator(renderer);
    const envTexture = pmremGenerator.fromScene(
      new RoomEnvironment(),
      0.04
    ).texture;
    scene.environment = envTexture;
    pmremGenerator.dispose();

    const maxAnisotropy = renderer.capabilities.getMaxAnisotropy();

    // 2. Balanced Warm/Cool Studio Lighting Rig (<= 3 shadow casters)
    const hemiLight = new THREE.HemisphereLight(0x65cbf3, 0x0f172a, 0.65);
    hemiLight.position.set(0, 15, 0);
    scene.add(hemiLight);

    const keyLight = new THREE.DirectionalLight(0xfff1d0, 2.6);
    keyLight.position.set(7, 11, 6);
    keyLight.castShadow = !isHeadless;
    keyLight.shadow.mapSize.set(1024, 1024);
    keyLight.shadow.camera.near = 1;
    keyLight.shadow.camera.far = 28;
    const d = 6.5;
    keyLight.shadow.camera.left = -d;
    keyLight.shadow.camera.right = d;
    keyLight.shadow.camera.top = d;
    keyLight.shadow.camera.bottom = -d;
    keyLight.shadow.bias = -0.0005;
    keyLight.shadow.normalBias = 0.02;
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(0x38bdf8, 1.35);
    rimLight.position.set(-7, 6, -6);
    scene.add(rimLight);

    // 3. PBR Materials (varying roughness by >= 0.25 across adjacent parts)
    const primaryGoldMat = new THREE.MeshPhysicalMaterial({
      color: 0xf59e0b,
      metalness: 0.95,
      roughness: 0.14,
      anisotropy: 0.8,
      anisotropyRotation: Math.PI / 4,
      clearcoat: 0.4,
    });

    const secondaryPlatinumMat = new THREE.MeshStandardMaterial({
      color: 0x94a3b8,
      metalness: 0.88,
      roughness: 0.44, // Differs by 0.30 from primaryGoldMat
    });

    const darkBasaltMat = new THREE.MeshStandardMaterial({
      color: 0x111827,
      metalness: 0.35,
      roughness: 0.72, // Differs by 0.28 from secondaryPlatinumMat
    });

    const crystalDomeMat = new THREE.MeshPhysicalMaterial({
      color: 0xe0f2fe,
      metalness: 0.0,
      roughness: 0.05,
      transmission: 0.94,
      ior: 1.58,
      thickness: 1.4,
      attenuationColor: new THREE.Color(0x38bdf8),
      attenuationDistance: 4.5,
      clearcoat: 1.0,
      transparent: true,
      depthWrite: false,
    });

    const strandMatA = new THREE.MeshPhysicalMaterial({
      color: 0x0053d6, // AlphaFold Very High confidence blue
      metalness: 0.45,
      roughness: 0.25,
      clearcoat: 0.8,
    });

    const strandMatB = new THREE.MeshPhysicalMaterial({
      color: 0x65cbf3, // AlphaFold Confident light blue
      metalness: 0.4,
      roughness: 0.3,
      clearcoat: 0.8,
    });

    const dialTexture = createProceduralDialTexture(maxAnisotropy);
    const dialMat = new THREE.MeshStandardMaterial({
      map: dialTexture,
      roughness: 0.35,
      metalness: 0.6,
      polygonOffset: true,
      polygonOffsetFactor: -1,
      polygonOffsetUnits: -1,
    });

    materialsRef.current = {
      primaryMetal: primaryGoldMat,
      secondaryMetal: secondaryPlatinumMat,
    };

    // 4. Composite 9-Part Procedural Hero Model (THREE.Group, bottom-center pivot at y=0)
    const vaultRoot = new THREE.Group();
    vaultRoot.position.set(0, 0, 0);
    scene.add(vaultRoot);

    // Contact Shadow Plane at y = 0.01
    const shadowTex = createContactShadowTexture();
    const shadowPlaneMat = new THREE.MeshBasicMaterial({
      map: shadowTex,
      transparent: true,
      depthWrite: false,
      opacity: 0.55,
    });
    const shadowPlane = new THREE.Mesh(
      new THREE.PlaneGeometry(11, 11),
      shadowPlaneMat
    );
    shadowPlane.rotation.x = -Math.PI / 2;
    shadowPlane.position.y = 0.01;
    scene.add(shadowPlane);

    // Part 1: Octagonal Stepped Vault Plinth (ExtrudeGeometry with bevels)
    const octagonShape = new THREE.Shape();
    const plinthRadius = 3.2;
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2 + Math.PI / 8;
      const x = Math.cos(a) * plinthRadius;
      const y = Math.sin(a) * plinthRadius;
      if (i === 0) octagonShape.moveTo(x, y);
      else octagonShape.lineTo(x, y);
    }
    octagonShape.closePath();

    const plinthGeo = new THREE.ExtrudeGeometry(octagonShape, {
      depth: 0.45,
      bevelEnabled: true,
      bevelSegments: 3,
      steps: 1,
      bevelSize: 0.12,
      bevelThickness: 0.1,
    });
    plinthGeo.rotateX(-Math.PI / 2);
    const plinthMesh = new THREE.Mesh(plinthGeo, darkBasaltMat);
    plinthMesh.position.y = 0.1;
    plinthMesh.receiveShadow = true;
    plinthMesh.castShadow = true;
    plinthMesh.userData = { partLabel: "Part 1: Octagonal Armored Basalt Plinth" };
    vaultRoot.add(plinthMesh);

    // Part 2: Calibration Chapter Ring Dial (coplanar Z-fighting prevented via offset + polygonOffset)
    const dialGeo = new THREE.CylinderGeometry(2.65, 2.75, 0.08, 64);
    const dialMesh = new THREE.Mesh(dialGeo, dialMat);
    dialMesh.position.y = 0.62;
    dialMesh.receiveShadow = true;
    dialMesh.userData = { partLabel: "Part 2: Fiduciary Calibration Chapter Ring" };
    vaultRoot.add(dialMesh);

    // Part 3: 6 Lathe-Sculpted Perimeter Fiduciary Columns
    const columnsGroup = new THREE.Group();
    const lathePoints = [
      new THREE.Vector2(0.0, 0.0),
      new THREE.Vector2(0.26, 0.0),
      new THREE.Vector2(0.22, 0.25),
      new THREE.Vector2(0.14, 0.4),
      new THREE.Vector2(0.14, 2.7),
      new THREE.Vector2(0.24, 2.95),
      new THREE.Vector2(0.28, 3.1),
      new THREE.Vector2(0.0, 3.1),
    ];
    const columnGeo = new THREE.LatheGeometry(lathePoints, 24);
    for (let i = 0; i < 6; i++) {
      const angle = (i / 6) * Math.PI * 2;
      const col = new THREE.Mesh(columnGeo, secondaryPlatinumMat);
      col.position.set(Math.cos(angle) * 2.35, 0.65, Math.sin(angle) * 2.35);
      col.castShadow = true;
      col.receiveShadow = true;
      col.userData = { partLabel: `Part 3: Fiduciary Perimeter Column #${i + 1}` };
      columnsGroup.add(col);
    }
    vaultRoot.add(columnsGroup);

    // Part 4: Upper Sovereign Architrave Ring (TorusGeometry)
    const architraveGeo = new THREE.TorusGeometry(2.35, 0.16, 24, 72);
    architraveGeo.rotateX(Math.PI / 2);
    const architraveMesh = new THREE.Mesh(architraveGeo, primaryGoldMat);
    architraveMesh.position.y = 3.82;
    architraveMesh.castShadow = true;
    architraveMesh.userData = { partLabel: "Part 4: Sovereign Gold Architrave Ring" };
    vaultRoot.add(architraveMesh);

    // Part 5: Outer Anisotropic Brushed Gold Gyro Ring
    const outerGyroGeo = new THREE.TorusGeometry(1.62, 0.09, 24, 72);
    const outerGyroMesh = new THREE.Mesh(outerGyroGeo, primaryGoldMat);
    outerGyroMesh.position.y = 2.45;
    outerGyroMesh.castShadow = true;
    outerGyroMesh.userData = { partLabel: "Part 5: Anisotropic Gold Cryptographic Gimbal" };
    vaultRoot.add(outerGyroMesh);

    // Part 6: Inner Platinum Counter-Rotating Gimbal Ring
    const innerGyroGeo = new THREE.TorusGeometry(1.36, 0.065, 20, 64);
    const innerGyroMesh = new THREE.Mesh(innerGyroGeo, secondaryPlatinumMat);
    innerGyroMesh.position.y = 2.45;
    innerGyroMesh.castShadow = true;
    innerGyroMesh.userData = { partLabel: "Part 6: Zero-Trust Inner Gimbal Ring" };
    vaultRoot.add(innerGyroMesh);

    // Part 7: Double-Helix Biomolecular Protein/DNA Core (TubeGeometry)
    const helixGroup = new THREE.Group();
    const curveA = new HelixCurve(0);
    const curveB = new HelixCurve(Math.PI);
    const tubeGeoA = new THREE.TubeGeometry(curveA, 100, 0.055, 16, false);
    const tubeGeoB = new THREE.TubeGeometry(curveB, 100, 0.055, 16, false);
    const strandMeshA = new THREE.Mesh(tubeGeoA, strandMatA);
    const strandMeshB = new THREE.Mesh(tubeGeoB, strandMatB);
    strandMeshA.castShadow = true;
    strandMeshB.castShadow = true;
    strandMeshA.userData = { partLabel: "Part 7: AlphaFold Biomolecular Helix Strand A" };
    strandMeshB.userData = { partLabel: "Part 7: AlphaFold Biomolecular Helix Strand B" };
    helixGroup.add(strandMeshA, strandMeshB);
    vaultRoot.add(helixGroup);

    // Part 8: InstancedMesh (>20 items: 48 Biomolecular Residue & Cryptographic Nodes)
    const nodeCount = 48;
    const nodeGeo = new THREE.IcosahedronGeometry(0.095, 2);
    const nodeMat = new THREE.MeshStandardMaterial({
      roughness: 0.22,
      metalness: 0.65,
    });
    const instancedNodes = new THREE.InstancedMesh(nodeGeo, nodeMat, nodeCount);
    instancedNodes.castShadow = true;
    instancedNodes.userData = {
      partLabel: "Part 8: 48 Instanced pLDDT Biomolecular Residue Nodes",
    };

    // Canonical 4-band AlphaFold pLDDT confidence colors
    const plddtPalette = [0x0053d6, 0x65cbf3, 0xffdb13, 0xff7d45];

    for (let i = 0; i < nodeCount; i++) {
      const t = i / nodeCount;
      const isStrandA = i % 2 === 0;
      const curve = isStrandA ? curveA : curveB;
      curve.getPoint(t, _dummyPos);
      _dummyQuat.identity();
      // Subtle ±15% scale variation per threejs skill directive
      const scaleVar = 0.88 + ((i * 17) % 25) * 0.01;
      _dummyScale.set(scaleVar, scaleVar, scaleVar);
      _dummyMatrix.compose(_dummyPos, _dummyQuat, _dummyScale);
      instancedNodes.setMatrixAt(i, _dummyMatrix);

      const colorHex = plddtPalette[i % plddtPalette.length];
      _tempColor.setHex(colorHex);
      instancedNodes.setColorAt(i, _tempColor);
    }
    instancedNodes.instanceMatrix.needsUpdate = true;
    if (instancedNodes.instanceColor)
      instancedNodes.instanceColor.needsUpdate = true;
    instancedNodes.computeBoundingSphere();
    helixGroup.add(instancedNodes);

    // Part 9: Optical Crystal Containment Dome + Beveled Crown Star
    const domeGeo = new THREE.CylinderGeometry(1.92, 1.92, 3.05, 48, 1, false);
    const domeMesh = new THREE.Mesh(domeGeo, crystalDomeMat);
    domeMesh.position.y = 2.22;
    domeMesh.renderOrder = 10;
    domeMesh.userData = { partLabel: "Part 9: Optical Sapphire Containment Vessel" };
    vaultRoot.add(domeMesh);

    // Crown Star Emblem
    const starShape = new THREE.Shape();
    const spikes = 8;
    for (let i = 0; i < spikes * 2; i++) {
      const r = i % 2 === 0 ? 0.52 : 0.22;
      const a = (i / (spikes * 2)) * Math.PI * 2;
      const x = Math.cos(a) * r;
      const y = Math.sin(a) * r;
      if (i === 0) starShape.moveTo(x, y);
      else starShape.lineTo(x, y);
    }
    starShape.closePath();
    const starGeo = new THREE.ExtrudeGeometry(starShape, {
      depth: 0.12,
      bevelEnabled: true,
      bevelSegments: 2,
      steps: 1,
      bevelSize: 0.04,
      bevelThickness: 0.04,
    });
    const starMesh = new THREE.Mesh(starGeo, primaryGoldMat);
    starMesh.position.set(0, 4.45, -0.06);
    starMesh.castShadow = true;
    starMesh.userData = { partLabel: "Part 9b: Solis Sovereign Crown Crest" };
    vaultRoot.add(starMesh);

    // Pre-warm shaders once after setup
    renderer.compile(scene, camera);

    // Raycasting setup for interactive part inspection
    const raycaster = new THREE.Raycaster();
    const pointer = new THREE.Vector2();
    const inspectableMeshes: THREE.Object3D[] = [
      plinthMesh,
      dialMesh,
      architraveMesh,
      outerGyroMesh,
      innerGyroMesh,
      strandMeshA,
      strandMeshB,
      instancedNodes,
      domeMesh,
      starMesh,
      ...columnsGroup.children,
    ];

    const onPointerDown = (e: PointerEvent) => {
      simStateRef.current.isDragging = true;
      simStateRef.current.prevPointerX = e.clientX;
      simStateRef.current.prevPointerY = e.clientY;
    };

    const onPointerMove = (e: PointerEvent) => {
      if (!simStateRef.current.isDragging) return;
      const dx = e.clientX - simStateRef.current.prevPointerX;
      const dy = e.clientY - simStateRef.current.prevPointerY;
      simStateRef.current.prevPointerX = e.clientX;
      simStateRef.current.prevPointerY = e.clientY;

      simStateRef.current.sphericalTheta -= dx * 0.007;
      simStateRef.current.sphericalPhi = THREE.MathUtils.clamp(
        simStateRef.current.sphericalPhi - dy * 0.006,
        0.25,
        1.48
      );
    };

    const onPointerUp = (e: PointerEvent) => {
      simStateRef.current.isDragging = false;
      const rect = renderer.domElement.getBoundingClientRect();
      pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      pointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
      raycaster.setFromCamera(pointer, camera);
      const hits = raycaster.intersectObjects(inspectableMeshes, false);
      if (hits.length > 0 && hits[0].object.userData?.partLabel) {
        setSelectedPartName(hits[0].object.userData.partLabel);
      }
    };

    const domElem = renderer.domElement;
    domElem.addEventListener("pointerdown", onPointerDown);
    window.addEventListener("pointermove", onPointerMove);
    window.addEventListener("pointerup", onPointerUp);

    // Resize observer
    const handleResize = () => {
      if (!container) return;
      const w = container.clientWidth || window.innerWidth;
      const h = container.clientHeight || 640;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    window.addEventListener("resize", handleResize);

    // 5. Lossless 60fps Animation Loop with Exponential Damping
    const clock = new THREE.Clock();
    let currentExploded = 0;
    let animFrameId = 0;

    const animate = () => {
      animFrameId = requestAnimationFrame(animate);
      const dt = Math.min(clock.getDelta(), 0.1);
      const state = simStateRef.current;

      // Smooth exponential damping for exploded-view separation
      currentExploded = THREE.MathUtils.damp(
        currentExploded,
        state.exploded,
        6.0,
        dt
      );

      // Apply exploded offsets smoothly
      architraveMesh.position.y = 3.82 + currentExploded * 1.1;
      starMesh.position.y = 4.45 + currentExploded * 1.85;
      domeMesh.position.y = 2.22 + currentExploded * 0.75;
      columnsGroup.position.y = currentExploded * 0.35;

      // Continuous kinematic rotations
      const rotDelta = dt * state.speed;
      outerGyroMesh.rotation.y += rotDelta * 0.65;
      outerGyroMesh.rotation.x += rotDelta * 0.32;
      innerGyroMesh.rotation.y -= rotDelta * 0.85;
      innerGyroMesh.rotation.z += rotDelta * 0.45;
      helixGroup.rotation.y += rotDelta * 0.5;
      starMesh.rotation.y -= rotDelta * 0.4;

      if (!state.isDragging) {
        state.sphericalTheta += rotDelta * 0.12;
      }

      // Compute target camera position from spherical coordinates
      const r = state.sphericalRadius;
      const phi = state.sphericalPhi;
      const theta = state.sphericalTheta;

      _desiredCamPos.set(
        r * Math.sin(phi) * Math.sin(theta),
        r * Math.cos(phi),
        r * Math.sin(phi) * Math.cos(theta)
      );

      const dampAlpha = 1 - Math.exp(-6.5 * dt);
      camera.position.lerp(_desiredCamPos, dampAlpha);
      _currentLookAt.lerp(_targetLookAt, dampAlpha);
      camera.lookAt(_currentLookAt);

      renderer.render(scene, camera);
    };

    animate();

    return () => {
      cancelAnimationFrame(animFrameId);
      domElem.removeEventListener("pointerdown", onPointerDown);
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("pointerup", onPointerUp);
      window.removeEventListener("resize", handleResize);

      envTexture.dispose();
      dialTexture.dispose();
      shadowTex.dispose();
      renderer.dispose();
    };
  }, []);

  return (
    <div
      className={
        isFullBleed
          ? "fixed inset-0 z-50 w-screen h-screen bg-[#090d16] overflow-hidden"
          : "relative w-full h-[78vh] min-h-[580px] rounded-2xl overflow-hidden border border-slate-800 bg-[#090d16]"
      }
    >
      {/* Dedicated WebGL Mount Container (isolated from React HUD re-renders) */}
      <div ref={canvasMountRef} className="w-full h-full cursor-grab active:cursor-grabbing" />

      {/* Minimal Top-Left Spec Badge (Zero Center Occlusion) */}
      <div
        style={{ backgroundColor: "rgba(11, 16, 29, 0.92)" }}
        className="absolute top-4 left-4 px-4 py-2.5 rounded-xl border border-slate-800 pointer-events-auto max-w-md"
      >
        <div className="flex items-center space-x-2">
          <Box className="w-4 h-4 text-amber-400 shrink-0" />
          <span className="text-xs font-serif-trust font-bold tracking-wider text-slate-100 uppercase">
            Solis 3D Cryptographic & Biomolecular Vault
          </span>
        </div>
        <div className="text-[11px] font-mono-code text-amber-300 mt-1 truncate">
          Inspected: {selectedPartName}
        </div>
      </div>

      {/* Top-Right Fullscreen Toggle */}
      {onToggleFullBleed && (
        <button
          onClick={() => {
            playFeedbackTone(audioEnabled, 640);
            onToggleFullBleed();
          }}
          style={{ backgroundColor: "rgba(11, 16, 29, 0.92)" }}
          className="absolute top-4 right-4 px-3 py-2 rounded-xl border border-slate-800 text-xs font-medium text-slate-200 hover:text-amber-300 hover:border-amber-500/40 transition flex items-center space-x-1.5"
        >
          {isFullBleed ? (
            <>
              <Minimize2 className="w-3.5 h-3.5 text-amber-400" />
              <span>Exit Full Viewport</span>
            </>
          ) : (
            <>
              <Maximize2 className="w-3.5 h-3.5 text-amber-400" />
              <span>Full-Bleed 3D Mode</span>
            </>
          )}
        </button>
      )}

      {/* Unified Collapsible Bottom Control Dock (<= 15% Viewport Footprint, Solid RGBA Surface) */}
      <div
        style={{
          bottom: "20px",
          left: "50%",
          transform: "translateX(-50%)",
          maxWidth: "min(920px, 94vw)",
          width: "100%",
        }}
        className="absolute z-20 flex flex-col items-center pointer-events-none"
      >
        {/* Collapse / Expand Tab */}
        <button
          onClick={() => {
            playFeedbackTone(audioEnabled, 480);
            setDockCollapsed((prev) => !prev);
          }}
          style={{ backgroundColor: "rgba(11, 16, 29, 0.95)" }}
          className="pointer-events-auto inline-flex items-center space-x-1.5 px-3.5 py-1 rounded-t-xl border border-b-0 border-slate-700 text-[11px] font-mono-code text-slate-300 hover:text-amber-300 transition"
        >
          {dockCollapsed ? (
            <>
              <ChevronUp className="w-3.5 h-3.5 text-amber-400" />
              <span>Show Vault Controls</span>
            </>
          ) : (
            <>
              <ChevronDown className="w-3.5 h-3.5 text-amber-400" />
              <span>Hide Controls (Zen Mode)</span>
            </>
          )}
        </button>

        {/* Main Horizontal Dock */}
        {!dockCollapsed && (
          <div
            style={{ backgroundColor: "rgba(11, 16, 29, 0.95)" }}
            className="pointer-events-auto w-full rounded-2xl border border-slate-700/90 px-4 py-3 shadow-2xl flex flex-wrap items-center justify-between gap-4 text-xs"
          >
            {/* Exploded View Slider */}
            <div className="flex items-center space-x-2.5 min-w-[180px]">
              <Layers className="w-4 h-4 text-amber-400 shrink-0" />
              <div className="flex-1">
                <div className="flex justify-between text-[10px] font-mono-code text-slate-400 mb-1">
                  <span>Exploded Assembly</span>
                  <span className="text-amber-300">
                    {Math.round(explodedFactor * 100)}%
                  </span>
                </div>
                <input
                  type="range"
                  min={0}
                  max={1}
                  step={0.01}
                  value={explodedFactor}
                  onChange={(e) => setExplodedFactor(parseFloat(e.target.value))}
                  className="w-full accent-amber-400 cursor-pointer h-1.5 bg-slate-800 rounded-lg"
                />
              </div>
            </div>

            {/* Kinematic Speed Slider */}
            <div className="flex items-center space-x-2.5 min-w-[150px]">
              <Sliders className="w-4 h-4 text-blue-400 shrink-0" />
              <div className="flex-1">
                <div className="flex justify-between text-[10px] font-mono-code text-slate-400 mb-1">
                  <span>Gimbal Velocity</span>
                  <span className="text-blue-300">{rotationSpeed.toFixed(1)}x</span>
                </div>
                <input
                  type="range"
                  min={0}
                  max={2.5}
                  step={0.1}
                  value={rotationSpeed}
                  onChange={(e) => setRotationSpeed(parseFloat(e.target.value))}
                  className="w-full accent-blue-400 cursor-pointer h-1.5 bg-slate-800 rounded-lg"
                />
              </div>
            </div>

            {/* Camera Presets */}
            <div className="flex items-center space-x-1.5">
              <Camera className="w-3.5 h-3.5 text-slate-400 mr-1" />
              {(
                [
                  { id: "overview", label: "Vault" },
                  { id: "helix", label: "Helix Core" },
                  { id: "crown", label: "Crest" },
                  { id: "aerial", label: "Orbit" },
                ] as const
              ).map((preset) => (
                <button
                  key={preset.id}
                  onClick={() => {
                    playFeedbackTone(audioEnabled, 580);
                    setCameraPreset(preset.id);
                  }}
                  className={`px-2.5 py-1 rounded-lg font-mono-code text-[11px] transition ${
                    cameraPreset === preset.id
                      ? "bg-amber-500/20 text-amber-300 border border-amber-500/40"
                      : "bg-slate-800/90 text-slate-400 hover:text-slate-200 border border-slate-700"
                  }`}
                >
                  {preset.label}
                </button>
              ))}
            </div>

            {/* PBR Finish Swatches */}
            <div className="flex items-center space-x-1.5">
              <Eye className="w-3.5 h-3.5 text-slate-400 mr-1" />
              {(
                [
                  { id: "sovereignGold", label: "Gold", color: "#f59e0b" },
                  { id: "platinumVault", label: "Platinum", color: "#e2e8f0" },
                  { id: "cobaltBio", label: "pLDDT Blue", color: "#0053d6" },
                ] as const
              ).map((swatch) => (
                <button
                  key={swatch.id}
                  onClick={() => {
                    playFeedbackTone(audioEnabled, 660);
                    setFinishPreset(swatch.id);
                  }}
                  className={`inline-flex items-center space-x-1.5 px-2.5 py-1 rounded-lg text-[11px] font-mono-code transition ${
                    finishPreset === swatch.id
                      ? "bg-slate-800 text-white border border-amber-400"
                      : "bg-slate-900 text-slate-400 border border-slate-800 hover:border-slate-700"
                  }`}
                >
                  <span
                    style={{ backgroundColor: swatch.color }}
                    className="w-2.5 h-2.5 rounded-full inline-block"
                  />
                  <span>{swatch.label}</span>
                </button>
              ))}
            </div>

            {/* Reset & Audio Toggles */}
            <div className="flex items-center space-x-1.5">
              <button
                onClick={() => {
                  setExplodedFactor(0);
                  setRotationSpeed(1.0);
                  setCameraPreset("overview");
                  setFinishPreset("sovereignGold");
                  playFeedbackTone(audioEnabled, 440);
                }}
                title="Reset Vault View"
                className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 border border-slate-700 transition"
              >
                <RotateCcw className="w-3.5 h-3.5" />
              </button>
              <button
                onClick={() => setAudioEnabled((prev) => !prev)}
                title="Toggle Acoustic Telemetry"
                className={`p-1.5 rounded-lg border transition ${
                  audioEnabled
                    ? "bg-amber-500/20 text-amber-300 border-amber-500/40"
                    : "bg-slate-800 text-slate-400 border-slate-700"
                }`}
              >
                {audioEnabled ? (
                  <Volume2 className="w-3.5 h-3.5" />
                ) : (
                  <VolumeX className="w-3.5 h-3.5" />
                )}
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
