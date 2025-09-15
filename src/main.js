import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';

// 初始化场景
const scene = new THREE.Scene();
scene.background = new THREE.Color(0x222222);

// 初始化相机
const camera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 1000);
camera.position.set(0, 5, 10);

// 初始化渲染器
const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setSize(window.innerWidth, window.innerHeight);
document.body.appendChild(renderer.domElement);

// 创建控制面板
const controlPanel = document.createElement('div');
controlPanel.style.position = 'absolute';
controlPanel.style.top = '10px';
controlPanel.style.left = '10px';
controlPanel.style.color = 'white';
controlPanel.style.backgroundColor = 'rgba(0,0,0,0.7)';
controlPanel.style.padding = '10px';
controlPanel.style.borderRadius = '5px';
controlPanel.style.maxHeight = '80vh';
controlPanel.style.overflowY = 'auto';
controlPanel.style.zIndex = '100';
document.body.appendChild(controlPanel);

// 添加光源
const ambientLight = new THREE.AmbientLight(0xffffff, 0.6);
scene.add(ambientLight);
const directionalLight = new THREE.DirectionalLight(0xffffff, 0.8);
directionalLight.position.set(5, 10, 7);
scene.add(directionalLight);

// 初始化轨道控制器
const controls = new OrbitControls(camera, renderer.domElement);
controls.enableDamping = true;

// 存储所有部件引用
const parts = {};

// 加载Blender模型
const loader = new GLTFLoader();
loader.load(
    './models/guitar副本.glb', // 替换为您的模型路径
    (gltf) => {
        const model = gltf.scene;
        scene.add(model);

        // 自动对焦到模型
        const box = new THREE.Box3().setFromObject(model);
        const center = box.getCenter(new THREE.Vector3());
        const size = box.getSize(new THREE.Vector3());
        
        controls.target.copy(center);
        controls.update();
        
        camera.position.copy(center);
        camera.position.z += size.z * 2;
        camera.lookAt(center);

        // 创建控制面板
        controlPanel.innerHTML = '<h3>部件显示控制</h3>';
        
        // 收集所有部件并创建开关
        model.traverse((child) => {
            if (child.isMesh && child.name) {
                // 存储部件引用
                parts[child.name] = child;
                child.visible = true; // 默认显示
                
                // 创建开关按钮
                const toggle = document.createElement('div');
                toggle.style.margin = '5px 0';
                toggle.style.display = 'flex';
                toggle.style.alignItems = 'center';
                
                const checkbox = document.createElement('input');
                checkbox.type = 'checkbox';
                checkbox.id = child.name;
                checkbox.checked = true;
                checkbox.style.marginRight = '8px';
                checkbox.addEventListener('change', (e) => {
                    parts[child.name].visible = e.target.checked;
                });
                
                const label = document.createElement('label');
                label.htmlFor = child.name;
                label.textContent = child.name;
                label.style.cursor = 'pointer';
                
                // 添加鼠标悬停高亮效果
                label.addEventListener('mouseenter', () => {
                    child.material.emissive = new THREE.Color(0x444444);
                });
                label.addEventListener('mouseleave', () => {
                    child.material.emissive = new THREE.Color(0x000000);
                });
                
                toggle.appendChild(checkbox);
                toggle.appendChild(label);
                controlPanel.appendChild(toggle);
            }
        });
    },
    undefined,
    (error) => {
        console.error('加载错误:', error);
        controlPanel.innerHTML = '模型加载失败: ' + error.message;
    }
);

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