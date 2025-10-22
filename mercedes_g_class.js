// 引入Three.js核心库和其他必要的模块
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';

// 初始化场景、相机和渲染器
const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 1000);
const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setSize(window.innerWidth, window.innerHeight);
document.body.appendChild(renderer.domElement);

// 设置相机位置
camera.position.z = 5;

// 添加轨道控制器
const controls = new OrbitControls(camera, renderer.domElement);

// 加载模型
const loader = new GLTFLoader();
loader.load(
    // 模型路径
    '/path/to/your/model.gltf',
    function (gltf) {
        const model = gltf.scene;
        scene.add(model);

        // 应用纹理和材质
        const textureLoader = new THREE.TextureLoader();
        const carTexture = textureLoader.load('https://placehold.co/256x256');
        const material = new THREE.MeshStandardMaterial({ map: carTexture });
        model.traverse(function (child) {
            if (child.isMesh) {
                child.material = material;
            }
        });

        // 添加光源
        const ambientLight = new THREE.AmbientLight(0xffffff, 0.5);
        scene.add(ambientLight);

        const directionalLight = new THREE.DirectionalLight(0xffffff, 0.8);
        directionalLight.position.set(1, 1, 1).normalize();
        scene.add(directionalLight);
    },
    undefined,
    function (error) {
        console.error(error);
    }
);

// 渲染循环
function animate() {
    requestAnimationFrame(animate);
    controls.update();
    renderer.render(scene, camera);
}
animate();

// 监听窗口大小变化
window.addEventListener('resize', () => {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
});