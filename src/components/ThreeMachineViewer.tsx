import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { ChevronDown, ChevronUp, Pause, Play, RotateCcw } from 'lucide-react';

type FinishId = 'factory_white' | 'slate_navy' | 'matte_graphite';
type CameraPresetId = 'hero' | 'front' | 'needle' | 'panel';

interface FinishConfig {
  id: FinishId;
  label: string;
  bodyHex: number;
  accentHex: number;
  swatch: string;
  roughness: number;
  metalness: number;
}

const FINISHES: FinishConfig[] = [
  {
    id: 'factory_white',
    label: 'سفید جک',
    bodyHex: 0xf1f5f9,
    accentHex: 0x0284c7,
    swatch: '#F1F5F9',
    roughness: 0.28,
    metalness: 0.08,
  },
  {
    id: 'slate_navy',
    label: 'سرمه‌ای صنعتی',
    bodyHex: 0x1e293b,
    accentHex: 0x38bdf8,
    swatch: '#1E293B',
    roughness: 0.34,
    metalness: 0.24,
  },
  {
    id: 'matte_graphite',
    label: 'گرافیت مات',
    bodyHex: 0x334155,
    accentHex: 0xd97706,
    swatch: '#334155',
    roughness: 0.62,
    metalness: 0.18,
  },
];

const CAMERA_PRESETS: Record<
  CameraPresetId,
  { label: string; pos: [number, number, number]; target: [number, number, number] }
> = {
  hero: { label: 'سه‌رخ', pos: [5.9, 3.6, 6.8], target: [0.0, 0.72, 0.0] },
  front: { label: 'روبه‌رو', pos: [0.0, 1.9, 7.1], target: [0.0, 0.8, 0.0] },
  needle: { label: 'مکانیزم سوزن', pos: [-3.2, 1.45, 2.5], target: [-1.45, 0.72, 0.0] },
  panel: { label: 'پنل و دایال', pos: [2.4, 1.75, 3.1], target: [1.1, 1.25, 0.22] },
};

function createDialTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d')!;
  ctx.fillStyle = '#0f172a';
  ctx.fillRect(0, 0, 256, 256);

  ctx.strokeStyle = '#334155';
  ctx.lineWidth = 10;
  ctx.beginPath();
  ctx.arc(128, 128, 108, 0, Math.PI * 2);
  ctx.stroke();

  ctx.strokeStyle = '#38bdf8';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(128, 128, 94, 0, Math.PI * 2);
  ctx.stroke();

  ctx.fillStyle = '#f8fafc';
  ctx.font = 'bold 24px monospace';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2 - Math.PI / 2;
    const tx = 128 + Math.cos(a) * 70;
    const ty = 128 + Math.sin(a) * 70;
    ctx.fillText(String(i + 1), tx, ty);
    ctx.strokeStyle = '#cbd5e1';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(128 + Math.cos(a) * 88, 128 + Math.sin(a) * 88);
    ctx.lineTo(128 + Math.cos(a) * 102, 128 + Math.sin(a) * 102);
    ctx.stroke();
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createPanelTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 256;
  const ctx = canvas.getContext('2d')!;
  ctx.fillStyle = '#0f172a';
  ctx.fillRect(0, 0, 512, 256);

  ctx.strokeStyle = '#0284c7';
  ctx.lineWidth = 6;
  ctx.strokeRect(10, 10, 492, 236);

  // Readout screen
  ctx.fillStyle = '#082f49';
  ctx.fillRect(36, 36, 260, 136);
  ctx.strokeStyle = '#38bdf8';
  ctx.lineWidth = 2;
  ctx.strokeRect(36, 36, 260, 136);

  ctx.fillStyle = '#7dd3fc';
  ctx.font = 'bold 58px monospace';
  ctx.fillText('4500', 58, 114);
  ctx.fillStyle = '#cbd5e1';
  ctx.font = '20px monospace';
  ctx.fillText('RPM  ·  STITCH 3.5mm', 56, 152);

  // Soft keys
  const keyColors = ['#0284c7', '#1e293b', '#1e293b', '#d97706'];
  const keyLabels = ['AUTO', 'TRIM', 'LED', 'SET'];
  for (let i = 0; i < 4; i++) {
    const x = 324 + (i % 2) * 82;
    const y = 40 + Math.floor(i / 2) * 74;
    ctx.fillStyle = keyColors[i];
    ctx.fillRect(x, y, 70, 58);
    ctx.fillStyle = '#f8fafc';
    ctx.font = 'bold 16px monospace';
    ctx.textAlign = 'center';
    ctx.fillText(keyLabels[i], x + 35, y + 34);
  }

  ctx.textAlign = 'left';
  ctx.fillStyle = '#94a3b8';
  ctx.font = 'bold 20px sans-serif';
  ctx.fillText('DIRECT-DRIVE  A4B / A5E', 38, 214);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createBrushedBumpTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d')!;
  ctx.fillStyle = '#808080';
  ctx.fillRect(0, 0, 256, 256);
  for (let y = 0; y < 256; y++) {
    const v = 112 + Math.floor(Math.sin(y * 0.7) * 14 + (Math.random() - 0.5) * 26);
    ctx.fillStyle = `rgb(${v},${v},${v})`;
    ctx.fillRect(0, y, 256, 1);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(2, 2);
  return tex;
}

function createContactShadowTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d')!;
  const grad = ctx.createRadialGradient(128, 128, 12, 128, 128, 120);
  grad.addColorStop(0, 'rgba(15, 23, 42, 0.42)');
  grad.addColorStop(0.55, 'rgba(15, 23, 42, 0.16)');
  grad.addColorStop(1, 'rgba(15, 23, 42, 0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 256, 256);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

const _vecTarget = new THREE.Vector3();
const _vecPos = new THREE.Vector3();

export default function ThreeMachineViewer() {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const [finishId, setFinishId] = useState<FinishId>('factory_white');
  const [explode, setExplode] = useState(0);
  const [preset, setPreset] = useState<CameraPresetId>('hero');
  const [stitchRunning, setStitchRunning] = useState(true);
  const [dockOpen, setDockOpen] = useState(true);
  const [webglError, setWebglError] = useState(false);

  const stateRef = useRef({
    finishId: 'factory_white' as FinishId,
    explode: 0,
    stitchRunning: true,
    camTransition: null as {
      pos: [number, number, number];
      target: [number, number, number];
    } | null,
    requestRender: () => {},
  });

  useEffect(() => {
    stateRef.current.finishId = finishId;
    stateRef.current.requestRender();
  }, [finishId]);

  useEffect(() => {
    stateRef.current.explode = explode;
    stateRef.current.requestRender();
  }, [explode]);

  useEffect(() => {
    stateRef.current.stitchRunning = stitchRunning;
    stateRef.current.requestRender();
  }, [stitchRunning]);

  const applyPreset = (id: CameraPresetId) => {
    setPreset(id);
    const p = CAMERA_PRESETS[id];
    stateRef.current.camTransition = { pos: p.pos, target: p.target };
    stateRef.current.requestRender();
  };

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const canvas = document.createElement('canvas');
    let gl: WebGL2RenderingContext | null = null;
    try {
      gl = canvas.getContext('webgl2', {
        alpha: false,
        antialias: true,
        depth: true,
        stencil: false,
        powerPreference: 'default',
        failIfMajorPerformanceCaveat: false,
      });
    } catch {
      gl = null;
    }

    if (!gl || gl.isContextLost()) {
      setWebglError(true);
      return;
    }

    const isSoftwareGl = (() => {
      try {
        const ext = gl.getExtension('WEBGL_debug_renderer_info');
        const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
        const gpu = String(gl.getParameter(param) || '');
        return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
      } catch {
        return true;
      }
    })();

    const onContextLost = (event: Event) => {
      event.preventDefault();
      setWebglError(true);
    };
    canvas.addEventListener('webglcontextlost', onContextLost, false);

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        canvas,
        context: gl,
        antialias: !isSoftwareGl,
        powerPreference: 'default',
      });
    } catch {
      canvas.removeEventListener('webglcontextlost', onContextLost, false);
      setWebglError(true);
      return;
    }

    const width = container.clientWidth || 960;
    const height = container.clientHeight || 540;
    renderer.setSize(width, height);
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2));
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.08;
    renderer.shadowMap.enabled = !isSoftwareGl;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    container.innerHTML = '';
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0xe2e8f0);
    scene.fog = new THREE.Fog(0xe2e8f0, 14, 34);

    const pmrem = new THREE.PMREMGenerator(renderer);
    scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    pmrem.dispose();

    const camera = new THREE.PerspectiveCamera(36, width / height, 0.1, 80);
    camera.position.set(...CAMERA_PRESETS.hero.pos);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.target.set(...CAMERA_PRESETS.hero.target);
    controls.enableDamping = !isSoftwareGl;
    controls.dampingFactor = 0.08;
    controls.minDistance = 2.1;
    controls.maxDistance = 12;
    controls.maxPolarAngle = Math.PI * 0.49;
    controls.update();

    // Studio warm/cool lighting rig
    const hemi = new THREE.HemisphereLight(0xf0f9ff, 0x94a3b8, 0.95);
    scene.add(hemi);

    const key = new THREE.DirectionalLight(0xfff7ed, 2.2);
    key.position.set(6, 9, 6);
    key.castShadow = !isSoftwareGl;
    key.shadow.mapSize.set(1024, 1024);
    key.shadow.camera.left = -5;
    key.shadow.camera.right = 5;
    key.shadow.camera.top = 5;
    key.shadow.camera.bottom = -5;
    key.shadow.bias = -0.0005;
    key.shadow.normalBias = 0.02;
    scene.add(key);

    const rim = new THREE.DirectionalLight(0xbae6fd, 1.0);
    rim.position.set(-6, 5, -5);
    scene.add(rim);

    // Textures
    const bumpTex = createBrushedBumpTexture();
    const dialTex = createDialTexture();
    const panelTex = createPanelTexture();
    const shadowTex = createContactShadowTexture();
    const maxAniso = renderer.capabilities.getMaxAnisotropy();
    dialTex.anisotropy = maxAniso;
    panelTex.anisotropy = maxAniso;

    // Shared PBR Materials
    const initialFinish = FINISHES[0];
    const bodyMat = new THREE.MeshStandardMaterial({
      color: initialFinish.bodyHex,
      roughness: initialFinish.roughness,
      metalness: initialFinish.metalness,
    });
    const accentMat = new THREE.MeshStandardMaterial({
      color: initialFinish.accentHex,
      roughness: 0.25,
      metalness: 0.4,
    });
    const chromeMat = new THREE.MeshStandardMaterial({
      color: 0xe2e8f0,
      roughness: 0.14,
      metalness: 0.95,
      bumpMap: bumpTex,
      bumpScale: 0.006,
    });
    const darkMetalMat = new THREE.MeshStandardMaterial({
      color: 0x1e293b,
      roughness: 0.52,
      metalness: 0.65,
    });
    const rubberMat = new THREE.MeshStandardMaterial({
      color: 0x0f172a,
      roughness: 0.88,
      metalness: 0.05,
    });
    const tableMat = new THREE.MeshStandardMaterial({
      color: 0xf8fafc,
      roughness: 0.72,
      metalness: 0.05,
      bumpMap: bumpTex,
      bumpScale: 0.004,
    });
    const floorMat = new THREE.MeshStandardMaterial({
      color: 0xdbe4ee,
      roughness: 0.86,
      metalness: 0.04,
    });
    const threadWhiteMat = new THREE.MeshStandardMaterial({
      color: 0xffffff,
      roughness: 0.85,
      metalness: 0.0,
    });
    const threadBlueMat = new THREE.MeshStandardMaterial({
      color: 0x0284c7,
      roughness: 0.85,
      metalness: 0.0,
    });

    // Floor & plinth table
    const floor = new THREE.Mesh(new THREE.PlaneGeometry(42, 42), floorMat);
    floor.rotation.x = -Math.PI / 2;
    floor.position.y = -0.32;
    floor.receiveShadow = true;
    scene.add(floor);

    const tableTop = new THREE.Mesh(new THREE.BoxGeometry(5.6, 0.2, 2.75), tableMat);
    tableTop.position.set(0, -0.1, 0);
    tableTop.castShadow = true;
    tableTop.receiveShadow = true;
    scene.add(tableTop);

    const tableTrim = new THREE.Mesh(new THREE.BoxGeometry(5.64, 0.04, 2.79), accentMat);
    tableTrim.position.set(0, -0.02, 0);
    scene.add(tableTrim);

    // Table legs
    const legGeo = new THREE.BoxGeometry(0.14, 0.22, 2.2);
    const leftLeg = new THREE.Mesh(legGeo, darkMetalMat);
    leftLeg.position.set(-2.2, -0.21, 0);
    const rightLeg = new THREE.Mesh(legGeo, darkMetalMat);
    rightLeg.position.set(2.2, -0.21, 0);
    scene.add(leftLeg, rightLeg);

    // Soft radial contact shadow beneath machine bed
    const contactShadow = new THREE.Mesh(
      new THREE.PlaneGeometry(4.6, 2.1),
      new THREE.MeshBasicMaterial({
        map: shadowTex,
        transparent: true,
        depthWrite: false,
      }),
    );
    contactShadow.rotation.x = -Math.PI / 2;
    contactShadow.position.set(0, 0.015, 0);
    scene.add(contactShadow);

    // Hero machine group (12+ composite PBR parts, pivoted flush at y=0)
    const machine = new THREE.Group();
    scene.add(machine);

    // 1. Machined bed plate (extruded rounded slab)
    const bedShape = new THREE.Shape();
    const bw = 2.05;
    const bd = 0.72;
    const br = 0.14;
    bedShape.moveTo(-bw + br, -bd);
    bedShape.lineTo(bw - br, -bd);
    bedShape.quadraticCurveTo(bw, -bd, bw, -bd + br);
    bedShape.lineTo(bw, bd - br);
    bedShape.quadraticCurveTo(bw, bd, bw - br, bd);
    bedShape.lineTo(-bw + br, bd);
    bedShape.quadraticCurveTo(-bw, bd, -bw, bd - br);
    bedShape.lineTo(-bw, -bd + br);
    bedShape.quadraticCurveTo(-bw, -bd, -bw + br, -bd);
    const bedGeo = new THREE.ExtrudeGeometry(bedShape, {
      depth: 0.22,
      bevelEnabled: true,
      bevelThickness: 0.03,
      bevelSize: 0.03,
      bevelSegments: 3,
    });
    bedGeo.rotateX(Math.PI / 2);
    const bedMesh = new THREE.Mesh(bedGeo, bodyMat);
    bedMesh.position.y = 0.26;
    bedMesh.castShadow = true;
    bedMesh.receiveShadow = true;
    machine.add(bedMesh);

    // Stainless throat / needle plate
    const throatPlate = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.025, 0.84), chromeMat);
    throatPlate.position.set(-1.38, 0.295, 0.02);
    throatPlate.receiveShadow = true;
    machine.add(throatPlate);

    // 2. Pillar + Upper Overhanging Arm (sculpted profile)
    const armShape = new THREE.Shape();
    armShape.moveTo(0.82, 0.24);
    armShape.lineTo(1.78, 0.24);
    armShape.lineTo(1.86, 1.56);
    armShape.quadraticCurveTo(1.86, 1.98, 1.44, 1.98);
    armShape.lineTo(-1.35, 1.98);
    armShape.quadraticCurveTo(-1.82, 1.98, -1.82, 1.54);
    armShape.lineTo(-1.82, 1.12);
    armShape.lineTo(-1.12, 1.12);
    armShape.lineTo(-1.12, 1.38);
    armShape.quadraticCurveTo(-1.12, 1.52, -0.88, 1.52);
    armShape.lineTo(0.66, 1.52);
    armShape.quadraticCurveTo(0.82, 1.52, 0.82, 1.32);
    armShape.closePath();

    const armGeo = new THREE.ExtrudeGeometry(armShape, {
      depth: 0.72,
      bevelEnabled: true,
      bevelThickness: 0.08,
      bevelSize: 0.07,
      bevelSegments: 4,
    });
    armGeo.translate(0, 0, -0.36);
    const armGroup = new THREE.Group();
    const armMesh = new THREE.Mesh(armGeo, bodyMat);
    armMesh.castShadow = true;
    armMesh.receiveShadow = true;
    armGroup.add(armMesh);

    // Accent strip along upper arm
    const stripe = new THREE.Mesh(new THREE.BoxGeometry(3.26, 0.055, 0.03), accentMat);
    stripe.position.set(0.02, 1.8, 0.445);
    armGroup.add(stripe);
    machine.add(armGroup);

    // 3. Integrated Direct-Drive Servo Motor Housing (exploded along +X)
    const servoGroup = new THREE.Group();
    const motorHousing = new THREE.Mesh(
      new THREE.CylinderGeometry(0.46, 0.48, 0.34, 32),
      darkMetalMat,
    );
    motorHousing.rotation.z = Math.PI / 2;
    motorHousing.position.set(2.04, 1.32, 0);
    motorHousing.castShadow = true;
    servoGroup.add(motorHousing);

    // Motor cooling fin ring
    const finRing = new THREE.Mesh(
      new THREE.TorusGeometry(0.44, 0.03, 12, 32),
      accentMat,
    );
    finRing.rotation.y = Math.PI / 2;
    finRing.position.set(2.08, 1.32, 0);
    servoGroup.add(finRing);

    // Handwheel with chrome rim
    const handwheelGroup = new THREE.Group();
    handwheelGroup.position.set(2.3, 1.32, 0);
    const wheelRim = new THREE.Mesh(
      new THREE.CylinderGeometry(0.38, 0.38, 0.14, 32),
      chromeMat,
    );
    wheelRim.rotation.z = Math.PI / 2;
    wheelRim.castShadow = true;
    const wheelCap = new THREE.Mesh(
      new THREE.CylinderGeometry(0.24, 0.24, 0.16, 24),
      rubberMat,
    );
    wheelCap.rotation.z = Math.PI / 2;
    handwheelGroup.add(wheelRim, wheelCap);
    servoGroup.add(handwheelGroup);
    machine.add(servoGroup);

    // 4. Digital Control Panel (exploded along +Z)
    const panelGroup = new THREE.Group();
    const panelBezel = new THREE.Mesh(
      new THREE.BoxGeometry(0.86, 0.44, 0.09),
      darkMetalMat,
    );
    panelBezel.position.set(1.32, 1.56, 0.45);
    panelBezel.castShadow = true;
    const panelScreen = new THREE.Mesh(
      new THREE.PlaneGeometry(0.76, 0.36),
      new THREE.MeshBasicMaterial({ map: panelTex }),
    );
    panelScreen.position.set(1.32, 1.56, 0.498);
    panelGroup.add(panelBezel, panelScreen);
    machine.add(panelGroup);

    // 5. Stitch-Length Dial (exploded along +Z)
    const dialGroup = new THREE.Group();
    const dialBody = new THREE.Mesh(
      new THREE.CylinderGeometry(0.19, 0.22, 0.14, 32),
      chromeMat,
    );
    dialBody.rotation.x = Math.PI / 2;
    dialBody.position.set(1.32, 0.94, 0.46);
    const dialFace = new THREE.Mesh(
      new THREE.CircleGeometry(0.175, 32),
      new THREE.MeshBasicMaterial({ map: dialTex }),
    );
    dialFace.position.set(1.32, 0.94, 0.533);
    dialGroup.add(dialBody, dialFace);
    machine.add(dialGroup);

    // Reverse feed lever
    const lever = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.07, 0.08), accentMat);
    lever.position.set(1.32, 0.56, 0.48);
    machine.add(lever);

    // 6. Needle Head Mechanism (exploded along -X / -Y)
    const headGroup = new THREE.Group();
    const facePlate = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.88, 0.72), chromeMat);
    facePlate.position.set(-1.89, 1.52, 0);
    facePlate.castShadow = true;
    headGroup.add(facePlate);

    // Tension dial assembly
    const tensionBase = new THREE.Mesh(
      new THREE.CylinderGeometry(0.08, 0.09, 0.18, 24),
      chromeMat,
    );
    tensionBase.rotation.x = Math.PI / 2;
    tensionBase.position.set(-1.55, 1.38, 0.48);
    headGroup.add(tensionBase);

    const tensionCap = new THREE.Mesh(
      new THREE.CylinderGeometry(0.065, 0.065, 0.08, 24),
      accentMat,
    );
    tensionCap.rotation.x = Math.PI / 2;
    tensionCap.position.set(-1.55, 1.38, 0.59);
    headGroup.add(tensionCap);

    // Animated needle bar + needle
    const needleAssembly = new THREE.Group();
    const needleBar = new THREE.Mesh(
      new THREE.CylinderGeometry(0.032, 0.032, 0.86, 16),
      chromeMat,
    );
    needleBar.position.set(-1.46, 0.92, 0.02);
    const needleTip = new THREE.Mesh(
      new THREE.CylinderGeometry(0.012, 0.002, 0.28, 12),
      chromeMat,
    );
    needleTip.position.set(-1.46, 0.42, 0.02);
    needleAssembly.add(needleBar, needleTip);
    headGroup.add(needleAssembly);

    // Presser bar + foot
    const presserBar = new THREE.Mesh(
      new THREE.CylinderGeometry(0.024, 0.024, 0.72, 16),
      darkMetalMat,
    );
    presserBar.position.set(-1.35, 0.86, -0.02);
    const presserFoot = new THREE.Mesh(
      new THREE.BoxGeometry(0.28, 0.045, 0.12),
      chromeMat,
    );
    presserFoot.position.set(-1.43, 0.34, 0.0);
    headGroup.add(presserBar, presserFoot);

    // Animated take-up lever
    const takeUpGroup = new THREE.Group();
    takeUpGroup.position.set(-1.72, 1.72, 0.26);
    const takeUpArm = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.26, 0.05), chromeMat);
    takeUpArm.position.y = 0.11;
    takeUpGroup.add(takeUpArm);
    headGroup.add(takeUpGroup);

    // LED work lamp housing
    const ledLamp = new THREE.Mesh(
      new THREE.BoxGeometry(0.22, 0.07, 0.14),
      new THREE.MeshStandardMaterial({
        color: 0xffffff,
        emissive: 0xe0f2fe,
        emissiveIntensity: 1.4,
        roughness: 0.2,
      }),
    );
    ledLamp.position.set(-1.36, 1.12, 0.14);
    headGroup.add(ledLamp);
    machine.add(headGroup);

    // 7. Twin-Cone Thread Stand (exploded along +Y)
    const standGroup = new THREE.Group();
    const standPole = new THREE.Mesh(
      new THREE.CylinderGeometry(0.032, 0.036, 1.9, 16),
      chromeMat,
    );
    standPole.position.set(1.92, 0.95, -0.66);
    standGroup.add(standPole);

    const trayPlate = new THREE.Mesh(
      new THREE.BoxGeometry(1.18, 0.05, 0.44),
      darkMetalMat,
    );
    trayPlate.position.set(1.92, 0.16, -0.66);
    standGroup.add(trayPlate);

    const coneGeo = new THREE.CylinderGeometry(0.09, 0.16, 0.56, 24);
    const cone1 = new THREE.Mesh(coneGeo, threadWhiteMat);
    cone1.position.set(1.62, 0.46, -0.66);
    cone1.castShadow = true;
    const cone2 = new THREE.Mesh(coneGeo, threadBlueMat);
    cone2.position.set(2.22, 0.46, -0.66);
    cone2.castShadow = true;
    standGroup.add(cone1, cone2);

    const crossBar = new THREE.Mesh(
      new THREE.CylinderGeometry(0.02, 0.02, 0.92, 12),
      chromeMat,
    );
    crossBar.rotation.z = Math.PI / 2;
    crossBar.position.set(1.92, 1.88, -0.66);
    standGroup.add(crossBar);
    machine.add(standGroup);

    // Animation & On-demand Software-WebGL-safe Render Loop
    let frameId = 0;
    let disposed = false;
    let lastTime = performance.now();
    let currentExplode = 0;
    let stitchPhase = 0;
    let renderBusy = false;
    let renderDirty = false;

    const afterDraw = (cb: () => void) => {
      const gl = renderer.getContext() as WebGL2RenderingContext;
      if (!gl || !gl.fenceSync) {
        frameId = window.setTimeout(cb, 80);
        return;
      }
      const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
      gl.flush();
      const poll = () => {
        if (disposed) {
          if (sync) gl.deleteSync(sync);
          return;
        }
        const status = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS);
        if (status === gl.UNSIGNALED) {
          frameId = window.setTimeout(poll, 6);
        } else {
          if (sync) gl.deleteSync(sync);
          frameId = window.setTimeout(cb, 70);
        }
      };
      frameId = window.setTimeout(poll, 6);
    };

    const stepScene = (dt: number) => {
      const finish = FINISHES.find((f) => f.id === stateRef.current.finishId) ?? FINISHES[0];
      bodyMat.color.setHex(finish.bodyHex);
      bodyMat.roughness = finish.roughness;
      bodyMat.metalness = finish.metalness;
      accentMat.color.setHex(finish.accentHex);

      currentExplode = THREE.MathUtils.damp(currentExplode, stateRef.current.explode, 7.5, dt);
      servoGroup.position.x = currentExplode * 0.95;
      panelGroup.position.z = currentExplode * 0.65;
      dialGroup.position.z = currentExplode * 0.55;
      headGroup.position.x = -currentExplode * 0.72;
      armGroup.position.y = currentExplode * 0.25;
      standGroup.position.y = currentExplode * 0.45;
      standGroup.position.z = -currentExplode * 0.32;

      if (stateRef.current.stitchRunning && !isSoftwareGl) {
        stitchPhase += dt * 7.2;
        needleAssembly.position.y = Math.sin(stitchPhase) * 0.14;
        takeUpGroup.rotation.x = Math.sin(stitchPhase - 0.6) * 0.32;
        handwheelGroup.rotation.x -= dt * 4.5;
      } else if (stateRef.current.stitchRunning && isSoftwareGl) {
        stitchPhase += dt * 2.4;
        needleAssembly.position.y = Math.sin(stitchPhase) * 0.12;
      }

      let transitionActive = false;
      if (stateRef.current.camTransition) {
        const goal = stateRef.current.camTransition;
        _vecPos.set(...goal.pos);
        _vecTarget.set(...goal.target);
        camera.position.lerp(_vecPos, 1 - Math.exp(-6.5 * dt));
        controls.target.lerp(_vecTarget, 1 - Math.exp(-6.5 * dt));
        if (
          camera.position.distanceTo(_vecPos) < 0.03 &&
          controls.target.distanceTo(_vecTarget) < 0.03
        ) {
          camera.position.copy(_vecPos);
          controls.target.copy(_vecTarget);
          stateRef.current.camTransition = null;
        } else {
          transitionActive = true;
        }
      }
      controls.update();

      const explodeMoving = Math.abs(currentExplode - stateRef.current.explode) > 0.004;
      return transitionActive || explodeMoving;
    };

    const requestRender = () => {
      if (disposed) return;
      if (renderBusy) {
        renderDirty = true;
        return;
      }
      renderBusy = true;
      frameId = requestAnimationFrame(() => {
        if (disposed) return;
        renderDirty = false;
        const now = performance.now();
        const dt = Math.min((now - lastTime) / 1000, 0.05);
        lastTime = now;
        const needsMore = stepScene(dt);
        renderer.render(scene, camera);

        const done = () => {
          renderBusy = false;
          if (!disposed && (renderDirty || needsMore || (stateRef.current.stitchRunning && !isSoftwareGl))) {
            requestRender();
          }
        };
        if (isSoftwareGl) afterDraw(done);
        else done();
      });
    };

    stateRef.current.requestRender = requestRender;

    controls.addEventListener('start', () => {
      stateRef.current.camTransition = null;
    });
    controls.addEventListener('change', () => {
      requestRender();
    });

    const handleResize = () => {
      if (!container || disposed) return;
      const w = container.clientWidth;
      const h = container.clientHeight;
      if (!w || !h) return;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
      requestRender();
    };
    window.addEventListener('resize', handleResize);

    if (!isSoftwareGl) {
      renderer.compile(scene, camera);
    }
    requestRender();

    return () => {
      disposed = true;
      cancelAnimationFrame(frameId);
      clearTimeout(frameId);
      window.removeEventListener('resize', handleResize);
      canvas.removeEventListener('webglcontextlost', onContextLost, false);
      controls.dispose();
      bumpTex.dispose();
      dialTex.dispose();
      panelTex.dispose();
      shadowTex.dispose();
      renderer.dispose();
    };
  }, []);

  return (
    <div className="relative w-full overflow-hidden rounded-2xl border border-slate-200 bg-[#E2E8F0]">
      {/* Top minimal overlay caption (hidden in static fallback) */}
      {!webglError && (
        <div className="pointer-events-none absolute top-4 right-4 z-10 rounded-lg bg-[#0F172A]/90 px-3.5 py-2 text-white">
          <p className="text-xs font-semibold">نمای سه‌بعدی تعاملی — راسته‌دوز دینام سرخود</p>
          <p className="text-[11px] text-slate-300">برای چرخش بکشید و برای زوم اسکرول کنید</p>
        </div>
      )}

      {/* Isolated WebGL mount container with studio-photo fallback */}
      {webglError ? (
        <div
          data-testid="three-showroom-fallback"
          className="grid grid-cols-1 items-center gap-6 bg-white p-6 md:grid-cols-12 md:p-8"
        >
          <div className="overflow-hidden rounded-xl border border-slate-200 bg-slate-100 md:col-span-7">
            <img
              src="/src/assets/images/machine_lockstitch_jack_1797798860672.jpg"
              alt="تصویر استودیویی چرخ راسته‌دوز دینام سرخود جک A4B"
              referrerPolicy="no-referrer"
              className="aspect-[4/3] w-full object-cover"
            />
          </div>
          <div className="flex flex-col gap-3 md:col-span-5">
            <p className="text-xs font-semibold text-[#0369A1]">نمای جایگزین تصویر استودیویی</p>
            <h3 className="text-lg font-bold text-[#0F172A]">
              ساختار راسته‌دوز دینام سرخود (JACK A4B / A5E)
            </h3>
            <p className="text-sm leading-7 text-slate-600">
              نمایش سه‌بعدی تعاملی (WebGL2) روی این دستگاه یا مرورگر در دسترس نیست. اجزای اصلی دستگاه در تصویر نمایش داده شده است:
            </p>
            <ul className="space-y-2 text-xs text-slate-700">
              <li className="flex items-start gap-2">
                <span className="text-[#0284C7]">—</span>
                <span>سرووموتور مستقیم سرخود با مصرف برق بهینه و صدای کم</span>
              </li>
              <li className="flex items-start gap-2">
                <span className="text-[#0284C7]">—</span>
                <span>پنل دیجیتال تنظیم سرعت (تا ۴۵۰۰–۵۰۰۰ دور در دقیقه)</span>
              </li>
              <li className="flex items-start gap-2">
                <span className="text-[#0284C7]">—</span>
                <span>سیستم نخ‌چین، پایه بلندکن خودکار و چراغ کار LED</span>
              </li>
              <li className="flex items-start gap-2">
                <span className="text-[#0284C7]">—</span>
                <span>دایال تنظیم گام دوخت و اهرم معکوس‌دوز صنعتی</span>
              </li>
            </ul>
          </div>
        </div>
      ) : (
        <div
          ref={mountRef}
          data-testid="three-showroom-canvas"
          className="h-[460px] w-full cursor-grab active:cursor-grabbing md:h-[540px]"
        />
      )}

      {/* Collapsible unified bottom control dock (zero backdrop-blur over WebGL) */}
      {!webglError && (
        <div className="pointer-events-none absolute inset-x-0 bottom-3 z-10 flex flex-col items-center px-3">
          <button
            type="button"
            onClick={() => setDockOpen((prev) => !prev)}
            className="pointer-events-auto mb-1.5 inline-flex items-center gap-1.5 rounded-t-lg rounded-b-sm bg-[#0F172A]/95 px-3 py-1 text-[11px] font-medium text-slate-100 transition-colors hover:bg-[#0F172A]"
          >
            {dockOpen ? (
              <>
                <ChevronDown className="h-3.5 w-3.5" />
                بستن کنترل‌ها
              </>
            ) : (
              <>
                <ChevronUp className="h-3.5 w-3.5" />
                نمایش کنترل‌ها
              </>
            )}
          </button>

          {dockOpen && (
            <div className="pointer-events-auto flex w-full max-w-[980px] flex-wrap items-center justify-between gap-4 rounded-xl border border-slate-700/80 bg-[#0F172A]/95 px-5 py-3 text-slate-100">
              {/* Exploded view slider */}
              <div className="flex min-w-[190px] flex-1 items-center gap-3 pl-2">
                <label
                  htmlFor="explode-slider"
                  className="whitespace-nowrap text-xs font-medium text-slate-300"
                >
                  نمای انفجاری
                </label>
                <input
                  id="explode-slider"
                  type="range"
                  min={0}
                  max={1}
                  step={0.05}
                  value={explode}
                  onChange={(e) => setExplode(Number(e.target.value))}
                  className="h-1.5 w-full cursor-pointer accent-[#38BDF8]"
                />
                <span className="w-10 shrink-0 text-left font-mono text-[11px] tabular-nums text-sky-300">
                  {Math.round(explode * 100)}%
                </span>
              </div>

              {/* Finish swatches */}
              <div className="flex items-center gap-1.5">
                {FINISHES.map((f) => (
                  <button
                    key={f.id}
                    type="button"
                    aria-label={`رنگ بدنه ${f.label}`}
                    onClick={() => setFinishId(f.id)}
                    className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-lg px-2.5 py-1.5 text-[11px] font-medium transition-colors ${
                      finishId === f.id
                        ? 'bg-slate-700 text-white ring-1 ring-sky-400'
                        : 'bg-slate-800/80 text-slate-300 hover:text-white'
                    }`}
                  >
                    <span
                      className="h-2.5 w-2.5 rounded-full border border-white/30"
                      style={{ backgroundColor: f.swatch }}
                    />
                    {f.label}
                  </button>
                ))}
              </div>

              {/* Camera presets */}
              <div className="flex items-center gap-1">
                {(Object.keys(CAMERA_PRESETS) as CameraPresetId[]).map((id) => (
                  <button
                    key={id}
                    type="button"
                    onClick={() => applyPreset(id)}
                    className={`whitespace-nowrap rounded-md px-2.5 py-1.5 text-[11px] font-medium transition-colors ${
                      preset === id
                        ? 'bg-[#0284C7] text-white'
                        : 'text-slate-300 hover:bg-slate-800 hover:text-white'
                    }`}
                  >
                    {CAMERA_PRESETS[id].label}
                  </button>
                ))}
              </div>

              {/* Animation toggle & reset */}
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  aria-label={stitchRunning ? 'توقف حرکت سوزن' : 'شروع حرکت سوزن'}
                  onClick={() => setStitchRunning((prev) => !prev)}
                  className="inline-flex items-center gap-1 whitespace-nowrap rounded-md bg-slate-800 px-2.5 py-1.5 text-[11px] font-medium text-slate-100 transition-colors hover:bg-slate-700"
                >
                  {stitchRunning ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
                  {stitchRunning ? 'توقف' : 'حرکت'}
                </button>
                <button
                  type="button"
                  aria-label="بازنشانی نما"
                  onClick={() => {
                    setExplode(0);
                    setFinishId('factory_white');
                    applyPreset('hero');
                  }}
                  className="inline-flex items-center justify-center rounded-md bg-slate-800 p-1.5 text-slate-200 transition-colors hover:bg-slate-700"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
