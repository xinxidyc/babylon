<template>
  <div style="position: relative; width: 100%; height: 100%;">
    <!-- 添加登录信息显示 -->
    <div style="position: absolute; top: 10px; right: 10px; background: rgba(0,0,0,0.5); color: #fff; padding: 5px; border-radius: 4px;">
      <div><img src="../assert/img/user.svg" alt="User Avatar" style="width: 30px; height: 30px; border-radius: 50%; margin-right: 5px;">: {{ username }}</div>
      <div><img src="../assert/img/blue.svg" alt="User Avatar" style="width: 30px; height: 30px; border-radius: 50%; margin-right: 5px;">: {{ blue }}
        <button style="margin-left: 8px;color: green;" @click="exchange('blue')">交易</button>
      </div>
      <div><img src="../assert/img/red.svg" alt="User Avatar" style="width: 30px; height: 30px; border-radius: 50%; margin-right: 5px;">: {{ red }}
        <button style="margin-left: 8px;color: red;" @click="exchange('red')">交易</button>
      </div>
    </div>
    <!-- 页面内容 -->
    <canvas ref="canvasRef" class="babylon-canvas"></canvas>
    <Switch v-model:checked="isPlaying" @change="toggleSound" checked-children="音乐开" un-checked-children="音乐关" style="position: absolute; bottom: 80px; right: 10px;width: 80px;"></Switch>
    <Slider v-model:value="lightIntensity" @change="updateLightIntensity" :min="0" :max="1" :step="0.01" style="width: 300px; position: absolute; bottom: 20px; right: 10px;background-color: bisque;
    border-radius: 5px;"></Slider>
    
    <!-- 新增交易弹出框 -->
    <Modal v-model:visible="tradeModalVisible" :title="`交易${tradeColor==='blue'?'蓝宝石':'红宝石'}`" @ok="confirmTrade" @cancel="cancelTrade" cancel-text="取消" ok-text="确定" width="400px" :wrap-class-name="'modelcss'">
      <div >
        <label>交易对象：</label>
        <Select v-model:value="to" placeholder="请选择交易对象" style="width: 100%; margin-top: 5px;">
          <Select.Option v-for="user in userlist" :key="user.id" :value="user.id">
            {{ user.username }}
          </Select.Option>
        </Select>
      </div>
      <div style="margin-top: 10px;">
        <label>交易金额：</label>
        <Input v-model:value="tradeAmount" type="number" placeholder="请输入金额" class="ant-input" />
      </div>
    </Modal>

    <!-- 新增密码确认弹窗 -->
    <Modal v-model:visible="passwordModalVisible" title="确认密码" @ok="confirmPassword" @cancel="cancelPassword" cancel-text="取消" ok-text="确认" width="300px" class="modelcss">
      <div>
        <label>请输入密码确认交易：</label>
        <Input.Password v-model:value="password" placeholder="请输入密码" class="ant-input" style="margin-top: 10px;" />
      </div>
    </Modal>
  </div>
</template>

<script setup lang="ts">
// 导入依赖
import { ref, onMounted } from 'vue'
import * as BABYLON from '@babylonjs/core';
import '@babylonjs/loaders';
import { Slider, Switch, Modal, Select, Input, message } from 'ant-design-vue';
import api from '../api/index';
import CryptoJS from 'crypto-js';


const secret = 'sdfferknkjd';



const username = ref(''); // 用户名
const userId = ref(''); // 用户ID
const blue=ref(0); // 蓝宝石数量
const red=ref(0); // 红色宝石数量
const userlist = ref([]);
// 响应式数据
const canvasRef = ref<HTMLCanvasElement | null>(null);
const isPlaying = ref(true); // 音乐播放状态
const lightIntensity = ref(1); // 环境光强度
let sound: BABYLON.Sound | null = null;
let light: BABYLON.HemisphericLight | null = null;

// 交易相关数据
const tradeModalVisible = ref(false); // 控制交易弹窗显示
const tradeColor = ref('blue'); // 交易颜色
const to = ref(undefined); // 交易对象
const tradeAmount = ref(0); // 交易金额

// 新增密码相关数据
const passwordModalVisible = ref(false); // 控制密码弹窗显示
const password = ref(''); // 用户输入的密码
const pendingTradeData = ref(null); // 保存待确认的交易数据

// 更新环境光强度的方法
const updateLightIntensity = () => {
  if (light) {
    light.intensity = lightIntensity.value;
  }
};

// 生命周期
onMounted(async () => {
    const userInfo = await api.get('userinfo');
    username.value = userInfo.user.username;
    userId.value = userInfo.user.id;
    blue.value = userInfo.user.blue;
    red.value = userInfo.user.red;
    
    if (!canvasRef.value) return;

    const engine = new BABYLON.Engine(canvasRef.value, true);
    const scene = new BABYLON.Scene(engine);
    
    const camera = new BABYLON.ArcRotateCamera(
        "camera",
        -Math.PI / 2, 
        Math.PI / 2.5, 
        25, // 将距离改远一点，看到整个场景
        new BABYLON.Vector3(0, 0, 0), 
        scene
    );
    camera.attachControl(canvasRef.value, true);
    
    // 创建环境光
    light = new BABYLON.HemisphericLight("light", new BABYLON.Vector3(0, 1, 0), scene);
    light.intensity = lightIntensity.value; // 初始化光强度

    const ground = BABYLON.MeshBuilder.CreateGround("ground", { width: 24, height: 24 }, scene); // 场地宽度和高度扩大一倍
    const groundMat = new BABYLON.StandardMaterial("groundMat");
    groundMat.diffuseTexture = new BABYLON.Texture("https://assets.babylonjs.com/environments/villagegreen.png"); // https://assets.babylonjs.com/environments/villagegreen.png
    groundMat.diffuseTexture.hasAlpha = true;
    ground.material = groundMat;

    //large ground
    const largeGroundMat = new BABYLON.StandardMaterial("largeGroundMat");
    largeGroundMat.diffuseTexture = new BABYLON.Texture("https://assets.babylonjs.com/environments/valleygrass.png");

    const largeGround = BABYLON.MeshBuilder.CreateGroundFromHeightMap("largeGround", "https://assets.babylonjs.com/environments/villageheightmap.png" /* url to height map */, 
        {width:150, height:150, subdivisions: 20, minHeight:0, maxHeight: 4}, scene);
    largeGround.material = largeGroundMat;
    largeGround.position.y = -0.01;

    const skybox = BABYLON.MeshBuilder.CreateBox("skyBox", {size:150}, scene);
    const skyboxMaterial = new BABYLON.StandardMaterial("skyBox", scene);
    skyboxMaterial.backFaceCulling = false;
    skyboxMaterial.reflectionTexture = new BABYLON.CubeTexture("/skybox/skybox", scene);
    skyboxMaterial.reflectionTexture.coordinatesMode = BABYLON.Texture.SKYBOX_MODE;
    skyboxMaterial.diffuseColor = new BABYLON.Color3(0, 0, 0);
    skyboxMaterial.specularColor = new BABYLON.Color3(0, 0, 0);
    skybox.material = skyboxMaterial;

    // audioEngine = await BABYLON.Engine.audioEngine; // 获取音频引擎
    sound = new BABYLON.Sound("name", "/img/specrte.mp3", scene, null, {
        loop: true,
        autoplay: true // 修改为自动播放
    });
    
    const faceUV = [
        new BABYLON.Vector4(0.5, 0, 0.75, 1), // rear face
        new BABYLON.Vector4(0, 0, 0.25, 1), // front face
        new BABYLON.Vector4(0.25, 0, 0.5, 1), // right side
        new BABYLON.Vector4(0.75, 0, 1, 1)  // left side
    ]; // 设置每个面的UV坐标为整个纹理

    // 创建原始房子
    const semi_house = BABYLON.MeshBuilder.CreateBox("semi_house", { faceUV: faceUV, wrap: true }, scene);
    semi_house.position.y = 0.5;
    semi_house.rotation.y = Math.PI / 2; // 设置房子旋转
    semi_house.position.x = 1;
    semi_house.position.z = -2;

    const boxMat = new BABYLON.StandardMaterial("boxMat", scene);
    boxMat.diffuseTexture = new BABYLON.Texture("/img/cubehouse.png", scene); // 使用纹理包围房子
    semi_house.material = boxMat;

    const roof = BABYLON.MeshBuilder.CreateCylinder("roof", { diameter: 1.3, height: 1.2, tessellation: 3 });
    roof.scaling.x = 0.75;
    roof.rotation.y = Math.PI / 2;
    roof.rotation.z = Math.PI / 2;
    roof.position.y = 1.22;
    roof.position.x = 1;
    roof.position.z = -2;
    const roofMat = new BABYLON.StandardMaterial("roofMat");
    roofMat.diffuseTexture = new BABYLON.Texture("https://assets.babylonjs.com/environments/roof.jpg", scene);
    roof.material = roofMat;

    semi_house.addChild(roof);

    // 创建长方形房子
    const faceUVLong = [
        new BABYLON.Vector4(0.5, 0, 0.75, 1), // rear face
        new BABYLON.Vector4(0, 0, 0.25, 1), // front face
        new BABYLON.Vector4(0.25, 0, 0.5, 1), // right side
        new BABYLON.Vector4(0.75, 0, 1, 1)  // left side
    ]; // 设置每个面的UV坐标为整个纹理

    const long_house = BABYLON.MeshBuilder.CreateBox("long_house", { faceUV: faceUVLong, wrap: true, width: 2 }, scene); // 宽度是原房子的两倍
    long_house.position.y = 0.5;
    long_house.position.x = 0; // 将长房子放置在原房子旁边

    const longHouseMat = new BABYLON.StandardMaterial("longHouseMat", scene);
    longHouseMat.diffuseTexture = new BABYLON.Texture("/img/cubehouse.png", scene); // 使用相同纹理
    long_house.material = longHouseMat;

    const longRoof = BABYLON.MeshBuilder.CreateCylinder("long_roof", { diameter: 2.6, height: 1.2, tessellation: 3 });
    longRoof.scaling.x = 0.35;
    longRoof.scaling.y = 1.85;
    longRoof.scaling.z = 0.55;
    longRoof.rotation.z = Math.PI / 2;
    longRoof.position.y = 1.22;
    longRoof.position.x = 0; // 将屋顶放置在长房子上方
    const longRoofMat = new BABYLON.StandardMaterial("longRoofMat");
    longRoofMat.diffuseTexture = new BABYLON.Texture("https://assets.babylonjs.com/environments/roof.jpg", scene);
    longRoof.material = longRoofMat;

    long_house.addChild(longRoof);

    const places = [
        [1, Math.PI / 2, 1, -8], // 0调整位置
        [0, Math.PI / 2, 1, -6],  // 1调整位置
        [1, Math.PI / 2, 1, -4],      // 2调整位置
        [0, Math.PI / 2, 5, -2],   // 3调整位置
        [1, Math.PI / -15, -3, -1], // 4调整位置
        [0, Math.PI / 2, 5, -4],// 5调整位置
        [1, Math.PI / -15, -2, 4],  //6 调整位置
        [0, Math.PI / 1.5, 5.5, 3],   // 7调整位置
        [1, Math.PI / -15, -5, -1], // 8调整位置
        [0, Math.PI / 2, 5, -7],  // 9调整位置
        [1, Math.PI / -15, -4, 3.5],  // 10调整位置
        [1, Math.PI / -15, -6, 3],  //11 新增房子，靠近道路左侧
        [0, Math.PI / -15, 0.5, 4.5]    // 12新增房子，靠近道路右侧
    ]; // 调整房子位置数组，使布局像乡村，有一条道路穿过

    const houses = []; // 存储房子实例
    const roofs = []; // 存储屋顶实例
    const labels = []; // 存储房子名称标签

    for (let i = 0; i < places.length; i++) {
        if (places[i][0] === 1) {
            houses[i] = semi_house.createInstance("house" + i); // 创建原始房子的实例
            roofs[i] = roof.createInstance("roof" + i); // 创建原始屋顶的实例
        } else {
            houses[i] = long_house.createInstance("house" + i); // 创建长房子的实例
            roofs[i] = longRoof.createInstance("roof" + i); // 创建长屋顶的实例
        }
        houses[i].rotation.y = places[i][1]; // 设置房子旋转
        houses[i].position.x = places[i][2]; // 设置房子位置X
        houses[i].position.z = places[i][3]; // 设置房子位置Z

        roofs[i].rotation.y = places[i][1]; // 设置屋顶旋转
        roofs[i].position.x = places[i][2]; // 设置屋顶位置X
        roofs[i].position.z = places[i][3]; // 设置屋顶位置Z
        roofs[i].position.y = houses[i].position.y + 0.72; // 设置屋顶高度

        // 创建房子名称标签
        const label = BABYLON.MeshBuilder.CreatePlane("label" + i, { size: 1 }, scene);
        label.position.x = places[i][2];
        label.position.z = places[i][3];
        label.position.y = roofs[i].position.y + 0.5; // 标签放置在屋顶上方
        label.rotation = new BABYLON.Vector3(0, 0, 0); // 标签字体立起来

        const labelMaterial = new BABYLON.StandardMaterial("labelMat" + i, scene);
        labelMaterial.diffuseTexture = new BABYLON.DynamicTexture("dynamicTexture" + i, { width: 512, height: 256 }, scene);
        labelMaterial.diffuseTexture.hasAlpha = true; // 标签面板透明
        labelMaterial.backFaceCulling = false; // 显示标签的两面

        const dynamicTexture = labelMaterial.diffuseTexture as BABYLON.DynamicTexture;
        dynamicTexture.drawText(
            "House " + i, 
            null, 
            100, 
            "bold 80px Arial", 
            "black", // 使用深青色字体
            "transparent" // 背景透明
        );

        label.material = labelMaterial;
        labels.push(label); // 存储标签
    }

    // 将人物加载代码移出循环，只创建一个人物
    BABYLON.SceneLoader.ImportMesh(
        "",
        "/img/",
        "walking2.glb",
        scene,
        (meshes, particleSystems, skeletons, animationGroups) => {
            const dude = meshes[0];
            dude.scaling = new BABYLON.Vector3(0.8, 0.8, 0.8);
                
            dude.position = new BABYLON.Vector3(3, 0, 0);
            dude.rotationQuaternion = null; // 清除旋转四元数
            dude.rotation = new BABYLON.Vector3(0, 0, 0); // 初始化旋转方向

            const walkAnimation = skeletons[0];
            let animationInstance = null;
            
            // 创建键盘监听对象
            const keyStatus = {
                w: false,
                s: false,
                a: false,
                d: false,
                isMoving: false
            };
            
            // 键盘按下事件
            const keyDownHandler = (evt) => {
                switch(evt.key.toLowerCase()) {
                    case 'w': 
                        keyStatus.w = true; 
                        break;
                    case 's': 
                        keyStatus.s = true; 
                        break;
                    case 'a': 
                        keyStatus.a = true; 
                        break;
                    case 'd': 
                        keyStatus.d = true; 
                        break;
                }
                
                // 检查是否开始移动
                if (!keyStatus.isMoving && (keyStatus.w || keyStatus.s || keyStatus.a || keyStatus.d)) {
                    keyStatus.isMoving = true;
                    // 开始播放动画
                    animationInstance = scene.beginAnimation(walkAnimation, 5, 50, true, 1.0);
                }
            };
            
            // 修复可能的错误：TypeScript 类型错误，为事件参数添加类型
            const keyUpHandler = (evt: KeyboardEvent) => {
                switch(evt.key.toLowerCase()) {
                    case 'w': 
                        keyStatus.w = false; 
                        break;
                    case 's': 
                        keyStatus.s = false; 
                        break;
                    case 'a': 
                        keyStatus.a = false; 
                        break;
                    case 'd': 
                        keyStatus.d = false; 
                        break;
                }
                
                // 检查是否停止移动
                if (keyStatus.isMoving && !keyStatus.w && !keyStatus.s && !keyStatus.a && !keyStatus.d) {
                    keyStatus.isMoving = false;
                    // 停止动画
                    if (animationInstance) {
                        animationInstance.pause();
                    }
                }
            };
            
            // 添加键盘事件监听
            window.addEventListener('keydown', keyDownHandler);
            window.addEventListener('keyup', keyUpHandler);
            
            // 在组件销毁时移除事件监听器，防止内存泄漏
            const cleanup = () => {
                window.removeEventListener('keydown', keyDownHandler);
                window.removeEventListener('keyup', keyUpHandler);
            };
            
            // 确保场景销毁时清理资源
            scene.onDispose = () => {
                cleanup();
            };
            
            // 先播放一帧正常的走路动画来重置姿势，然后暂停，等待用户操作
            scene.beginAnimation(walkAnimation, 10, 10, false, 1.0);
            
            const movementSpeed = 0.1;
            
            scene.onBeforeRenderObservable.add(() => {
                // 确保同时按相反方向键时不会出现冲突
                let moveX = 0;
                let moveZ = 0;
                
                if (keyStatus.w) moveZ += movementSpeed;
                if (keyStatus.s) moveZ -= movementSpeed;
                if (keyStatus.a) moveX -= movementSpeed;
                if (keyStatus.d) moveX += movementSpeed;
                
                // 只有在实际移动时才旋转和移动角色
                if (moveX !== 0 || moveZ !== 0) {
                    // 计算移动方向的角度
                    const angle = Math.atan2(moveX, moveZ);
                    dude.rotation.y = angle;
                    
                    // 应用移动
                    dude.position.x += moveX;
                    dude.position.z += moveZ;
                }
            });
        }
    );
    
    // tree 和其他场景元素也移出循环
    // tree
    const spriteManagerTrees = new BABYLON.SpriteManager("treesManager", "https://doc.babylonjs.com/img/getstarted/palmtree.png" , 2000, {width: 512, height: 1024}, scene);
    for (let i = 0; i < 100; i++) {
        const tree = new BABYLON.Sprite("tree", spriteManagerTrees);
        tree.position.x = Math.random() * (-30);
        tree.position.z = Math.random() * 20 + 8;
        tree.position.y = 0.5;
    }

    for (let i = 0; i < 100; i++) {
        const tree = new BABYLON.Sprite("tree", spriteManagerTrees);
        tree.position.x = Math.random() * (25) + 7;
        tree.position.z = Math.random() * -35  + 8;
        tree.position.y = 0.5;
    }

    const spriteManagerUFO = new BABYLON.SpriteManager("UFOManager", "https://assets.babylonjs.com/environments/ufo.png", 2, {width: 128, height: 76});
    const ufo = new BABYLON.Sprite("ufo", spriteManagerUFO);
    ufo.position.y = 4;
    ufo.playAnimation(0, 16, true, 125);

    const fountainProfile = [
        new BABYLON.Vector3(0, 0, 0),
        new BABYLON.Vector3(0.165 / 2, 0, 0), // 再次缩小宽度
        new BABYLON.Vector3(0.835 / 2, 0.335 / 2, 0), // 再次缩小高度
        new BABYLON.Vector3(0.665 / 2, 0.335 / 2, 0),
        new BABYLON.Vector3(0.665 / 2, 0.085 / 2, 0),
        new BABYLON.Vector3(0.085 / 2, 0.165 / 2, 0),
        new BABYLON.Vector3(0.085 / 2, 1.25 / 2, 0), // 再次缩小高度
        new BABYLON.Vector3(0.25 / 2, 1.415 / 2, 0)  // 再次缩小高度
    ];
    const fountain = BABYLON.MeshBuilder.CreateLathe("fountain", {shape: fountainProfile, sideOrientation: BABYLON.Mesh.DOUBLESIDE}, scene);
    fountain.position = new BABYLON.Vector3(-2, 0, -4); // 将喷泉放置在空地中心

    // 创建粒子系统
    const particleSystem = new BABYLON.ParticleSystem("particles", 5000, scene); // 将最大粒子数量从5000增加到10000

    // 粒子纹理
    particleSystem.particleTexture = new BABYLON.Texture("/img/flare.png", scene);

    // 粒子发射器设置为喷泉顶部
    particleSystem.emitter = fountain; // 发射器为喷泉
    // 修改发射器范围（可选，根据需要调整）
    particleSystem.minEmitBox = new BABYLON.Vector3(-0.1, 1.415 / 2, -0.1);
    particleSystem.maxEmitBox = new BABYLON.Vector3(0.1, 1.415 / 2, 0.1);

    // 粒子颜色
    particleSystem.color1 = new BABYLON.Color4(0.7, 0.8, 1.0, 1.0);
    particleSystem.color2 = new BABYLON.Color4(0.2, 0.5, 1.0, 1.0);
    particleSystem.colorDead = new BABYLON.Color4(0, 0, 0.2, 0.0);

    // 粒子大小
    particleSystem.minSize = 0.05;
    particleSystem.maxSize = 0.25;

    // 粒子生命周期
    particleSystem.minLifeTime = 1;
    particleSystem.maxLifeTime = 3; // 延长粒子生命周期（例如，将最大生命周期从2调整为3）

    // 粒子发射速率从100调整为200
    particleSystem.emitRate = 200;

    // 减小重力使粒子下降速度较慢（从-18.81调整为-20）
    particleSystem.gravity = new BABYLON.Vector3(0, -20, 0);

    // 粒子发射方向
    particleSystem.direction1 = new BABYLON.Vector3(-1, 5, 1);
    particleSystem.direction2 = new BABYLON.Vector3(1, 5, -1);

    // 粒子速度
    particleSystem.minEmitPower = 1;
    particleSystem.maxEmitPower = 3;
    particleSystem.updateSpeed = 0.025;

    // 启动粒子系统
    particleSystem.start();

    // 创建路灯
    const lampLight = new BABYLON.SpotLight("lampLight", BABYLON.Vector3.Zero(), new BABYLON.Vector3(0, -1, 0), Math.PI, 1, scene);
    lampLight.diffuse = BABYLON.Color3.Yellow();

    //shape to extrude
    const lampShape = [];
    for (let i = 0; i < 20; i++) {
        lampShape.push(new BABYLON.Vector3(Math.cos(i * Math.PI / 10) / 4, Math.sin(i * Math.PI / 10) / 4, 0)); // 缩小形状
    }
    lampShape.push(lampShape[0]); //close shape

    //extrusion path
    const lampPath = [];
    lampPath.push(new BABYLON.Vector3(2, 0, 0));
    lampPath.push(new BABYLON.Vector3(2, 2.5, 0)); // 缩小路径高度
    for (let i = 0; i < 20; i++) {
        lampPath.push(new BABYLON.Vector3(
            2.26 + Math.cos(Math.PI - i * Math.PI / 40) / 4,  
            2.5 + Math.sin(Math.PI - i * Math.PI / 40) / 4, 
            0
        )); // 缩小路径
    }
    lampPath.push(new BABYLON.Vector3(2.55, 2.75, 0)); // 缩小路径终点

    const yellowMat = new BABYLON.StandardMaterial("yellowMat");
    yellowMat.emissiveColor = BABYLON.Color3.Yellow();

    //extrude lamp
    const lamp = BABYLON.MeshBuilder.ExtrudeShape("lamp", {cap: BABYLON.Mesh.CAP_END, shape: lampShape, path: lampPath, scale: 0.125}); // 缩小比例
    
    //add bulb
    const bulb = BABYLON.MeshBuilder.CreateSphere("bulb", {diameterX: 0.375, diameterZ: 0.2, diameterY: 0.2}); // 缩小灯泡尺寸
    
    bulb.material = yellowMat;
    bulb.parent = lamp;
    bulb.position.x = 2.5; // 缩小灯泡位置
    bulb.position.y = 2.625; // 缩小灯泡位置

    lampLight.parent = bulb;

    const lamp3 = lamp.clone("lamp3");
    lamp3.position.z = -8; 

    const lamp1 = lamp.clone("lamp1");
    lamp1.position.x = -8;
    lamp1.position.z = 1.2;
    lamp1.rotation.y = Math.PI / 2;

    const lamp2 = lamp1.clone("lamp2");
    lamp2.position.x = -2.7;
    lamp2.position.z = 0.8;
    lamp2.rotation.y = -Math.PI / 2;

 
    engine.runRenderLoop(() => {
        scene.render();
    });
});

// 方法
const toggleSound = () => {
    if (sound && !isPlaying.value) { // 检查声音是否正在播放
        sound.pause(); // 暂停音乐
    } else if (sound) {
        sound.play(); // 播放音乐

    }
}

const exchange = async (color) => {
    tradeColor.value = color;
    tradeModalVisible.value = true;
    const res = await api.get('/otherUser')
    userlist.value = res.users
}

const confirmTrade = async() => {
    // 蓝宝石交易直接处理
    if(tradeColor.value==='blue'){
        await api.post('/blueExchange',{from: userId.value,to:to.value,amount:tradeAmount.value})
        console.log(`交易${tradeColor.value}：对象 ${to.value}，金额 ${tradeAmount.value}`);
        message.success('蓝宝石交易成功');
        passwordModalVisible.value = false;
        pendingTradeData.value = null;
        tradeModalVisible.value = false;
        const userInfo = await api.get('userinfo');
        username.value = userInfo.user.username;
        userId.value = userInfo.user.id;
        blue.value = userInfo.user.blue;
        red.value = userInfo.user.red;
    }else if(tradeColor.value==='red'){
        // 红宝石交易需要密码确认
        pendingTradeData.value = {
            from: userId.value,
            to: to.value,
            amount: tradeAmount.value
        };
        tradeModalVisible.value = false;
        passwordModalVisible.value = true;
    }
    
}

// 使用 crypto-js 的加密函数
const encrypt = (text: string) => {
  try {
    const encrypted = CryptoJS.AES.encrypt(text, secret).toString();
    return encrypted;
  } catch (error) {
    console.error('加密失败:', error);
    return text;
  }
};
// 新增密码确认方法
const confirmPassword = async() => {
    try {
        if(pendingTradeData.value.amount.length != 6){
            message.error('密码长度必须为6位数');
            return;
        }
        // 执行红宝石交易，包含密码验证
        await api.post('/redExchange', {
            ...pendingTradeData.value,
            password: await encrypt(password.value.toString()) // 使用加密函数
        });
        
        console.log(`交易红宝石：对象 ${pendingTradeData.value.to}，金额 ${pendingTradeData.value.amount}`);
        message.success('红宝石交易成功');
        // 清理数据
        passwordModalVisible.value = false;
        password.value = '';
        pendingTradeData.value = null;
        
        const userInfo = await api.get('userinfo');
        username.value = userInfo.user.username;
        userId.value = userInfo.user.id;
        blue.value = userInfo.user.blue;
        red.value = userInfo.user.red;
        
    } catch (error) {
        console.error('交易失败:', error);
        // 可以在这里添加错误提示
    }
}

// 新增取消密码确认方法
const cancelPassword = () => {
    passwordModalVisible.value = false;
    password.value = '';
    pendingTradeData.value = null;
}

const cancelTrade = () => {
    tradeModalVisible.value = false;
}
</script>
<style scoped lang="less">
/* 组件样式 */
.babylon-canvas {
  width: 100%;
  height: 100%;
  display: block;
  outline: none;
}
.ant-input {
    width: 100%;
}
.modelcss {
    :deep(.ant-modal-content) {  
        background-color: #91fff98a;
    }
}
</style>
<style lang="less">
.modelcss .ant-modal-content {
    background: #91fff98a !important;
}
.modelcss .ant-modal-header {
    background: none !important;
}
</style>


