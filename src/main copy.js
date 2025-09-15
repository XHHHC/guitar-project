import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';

// 初始化场景
const scene = new THREE.Scene();
scene.background = new THREE.Color(0x222222);

const camera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 1000);
const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setSize(window.innerWidth, window.innerHeight);
document.body.appendChild(renderer.domElement);

// 光源设置（增强亮度）
const ambientLight = new THREE.AmbientLight(0xffffff, 1.0);
scene.add(ambientLight);
const directionalLight = new THREE.DirectionalLight(0xffffff, 1.2);
directionalLight.position.set(5, 10, 7);
scene.add(directionalLight);

// 轨道控制器
const controls = new OrbitControls(camera, renderer.domElement);
controls.enableDamping = true;

// 高亮材质
const highlightMaterial = new THREE.MeshStandardMaterial({
    color: 0xFFA500,
    emissive: 0xFFA500,
    emissiveIntensity: 0.5,
    roughness: 0.3
});

// 存储Body部件的原始材质
let bodyOriginalMaterial = null;
let bodyMesh = null;

// 加载模型
const loader = new GLTFLoader();
loader.load(
    './models/guitar1.glb',
    (gltf) => {
        const model = gltf.scene;
        scene.add(model);

        // 1. 查找Body部件
        model.traverse((child) => {
            if (child.isMesh && child.name === 'Body') {
                bodyMesh = child;
                bodyOriginalMaterial = child.material;
                console.log('找到Body部件:', bodyMesh);
            }
        });

        if (!bodyMesh) {
            console.error('未找到名为"Body"的部件');
            return;
        }

        // 2. 设置相机对准Body
        const box = new THREE.Box3().setFromObject(bodyMesh);
        const center = box.getCenter(new THREE.Vector3());
        const size = box.getSize(new THREE.Vector3());
        
        camera.position.copy(center);
        camera.position.z += size.length() * 1.5;
        camera.lookAt(center);
        controls.target.copy(center);
        controls.update();

        // 3. 设置Body专属的高亮交互
        setupBodyHighlight();
    },
    undefined,
    (error) => console.error('加载错误:', error)
);

// 设置Body高亮交互
function setupBodyHighlight() {
    const raycaster = new THREE.Raycaster();
    const mouse = new THREE.Vector2();
    let isBodyHovered = false;

    function onMouseMove(event) {
        // 计算鼠标标准化坐标
        mouse.x = (event.clientX / window.innerWidth) * 2 - 1;
        mouse.y = -(event.clientY / window.innerHeight) * 2 + 1;
        
        // 检测与Body的相交
        raycaster.setFromCamera(mouse, camera);
        const intersects = raycaster.intersectObject(bodyMesh);
        
        // 处理悬停状态变化
        if (intersects.length > 0 && !isBodyHovered) {
            // 鼠标进入Body
            isBodyHovered = true;
            bodyMesh.material = highlightMaterial;
            console.log('Body高亮显示');
        } 
        else if (intersects.length === 0 && isBodyHovered) {
            // 鼠标离开Body
            isBodyHovered = false;
            bodyMesh.material = bodyOriginalMaterial;
            console.log('恢复Body原始材质');
        }
    }

    window.addEventListener('mousemove', onMouseMove);
}

// 动画循环
function animate() {
    requestAnimationFrame(animate);
    controls.update();
    renderer.render(scene, camera);
}
animate();

// 窗口大小调整
window.addEventListener('resize', () => {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
});