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
    <Slider v-model:value="lightIntensity" @change="updateLightIntensity" :min="0" :max="2" :step="0.01" style="width: 300px; position: absolute; bottom: 20px; right: 10px;background-color: bisque;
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

     <Modal 
      v-model:visible="objectModalVisible" 
      title="物体管理" 
      @ok="generateObject" 
      @cancel="closeObjectModal" 
      cancel-text="取消" 
      ok-text="生成" 
      width="800px" 
      :confirm-loading="loading"
      :wrap-class-name="'modelcss'"
    >
      <!-- Tab页面 -->
      <Tabs default-active-key="1">
        <!-- 我的创意页签 -->
        <Tabs.TabPane tab="我的创意" key="1">
          <div style="margin-bottom: 20px;">
            <Table
              :dataSource="objectList" 
              :columns="objectColumns" 
              :pagination="false"
              size="small"
              bordered
            >
              <template #bodyCell="{ column, record, index }">
                <template v-if="column.key === 'operation'">
                  <Button 
                    type="link" 
                    size="small" 
                    @click="useObject(record)"
                    style="color: green; margin-left: 8px;"
                  >
                    使用
                  </Button>
                  <Button 
                    type="link" 
                    size="small" 
                    @click="deleteObject(record)"
                    style="color: red; margin-left: 8px;"
                  >
                    删除
                  </Button>
                  <Button 
                    type="link" 
                    size="small" 
                    @click="shareObject(record)"
                    style="color: orange; margin-left: 8px;"
                  >
                    分享
                  </Button>
                </template>
              </template>
            </Table>
          </div>
        </Tabs.TabPane>
        
        <!-- 广场页签 -->
        <Tabs.TabPane tab="广场" key="2">
          <div style="margin-bottom: 20px;">
            <Table
              :dataSource="publicObjectList" 
              :columns="publicObjectColumns" 
              :pagination="false"
              size="small"
              bordered
            >
              <template #bodyCell="{ column, record, index }">
                <template v-if="column.key === 'operation'">
                  <Button 
                    type="link" 
                    size="small" 
                    @click="usePublicObject(record)"
                    style="color: green; margin-left: 8px;"
                  >
                    使用
                  </Button>
                </template>
              </template>
            </Table>
          </div>
        </Tabs.TabPane>
      </Tabs>

      <!-- 文本域输入框 -->
      <div style="margin-bottom: 15px;">
        <label style="display: block; margin-bottom: 5px; font-weight: bold;">物体描述：</label>
        <Textarea 
          v-model:value="objectDescription" 
          :rows="4" 
          placeholder="请输入物体描述，例如：创建一个红色的立方体，位置在(10, 2, 10)，大小为2x2x2"
        />
      </div>

      <div style="margin-bottom: 15px;">
        <label style="display: block; margin-bottom: 5px; font-weight: bold;">分享的描述：</label>
        <Input 
          v-model:value="description" 
          :rows="4" 
          placeholder="请输入分享描述，例如：红色的立方体"
        />
      </div>
      <!-- 生成按钮移到Modal的footer中 -->
    </Modal>
  </div>
</template>

<script setup lang="ts">
// 导入依赖
import { ref, onMounted } from 'vue'
import * as BABYLON from '@babylonjs/core';
import '@babylonjs/loaders';
import VueCookies from "vue-cookies";
import { Slider, Switch, Modal, Select, Input, message, Button, Table, Textarea, Tabs} from 'ant-design-vue';
import api from '../api/index';
import CryptoJS from 'crypto-js';
import { groundset, skyboxset, treeset, ufoandfountain, lampLightset, faceUV, peopleset, createSemicircleGate, laobanset, carset, createScreen, createVideoScreen, weilancreate } from './utils';

// const script = document.createElement('script');
//script.src = 'http://127.0.0.1:3001/send?tgc=${VueCookies.get('tgc')}&username=${username.value}';
//document.head.appendChild(script);
//const script = document.createElement("script");
//script.src = "http://127.0.0.1:3001/send?tgc=" + tgcValue +"&username="+ username.value;
//document.head.appendChild(script);
const username = ref(''); // 用户名
const selfobject = ref(`
    const sphere = BABYLON.MeshBuilder.CreateSphere("redSphere", {
        diameter: 2
    }, scene);
    sphere.position = new BABYLON.Vector3(0, 4.1, 0);
    const sphereMaterial = new BABYLON.StandardMaterial("sphereMaterial", scene);
    sphereMaterial.diffuseColor = new BABYLON.Color3(1, 0, 0);
    sphereMaterial.specularColor = new BABYLON.Color3(0.5, 0.5, 0.5);
    sphere.material = sphereMaterial;`)


const secret = 'sdfferknkjd';

const loading = ref(false);
const description = ref('');
const objectDescription = ref('');
const objectModalVisible=ref(false);
const userId = ref(''); // 用户ID
const blue=ref(0); // 蓝宝石数量
const red=ref(0); // 红色宝石数量
const userlist = ref([]);
// 响应式数据
const canvasRef = ref<HTMLCanvasElement | null>(null);
const isPlaying = ref(false); // 音乐播放状态
const lightIntensity = ref(2); // 环境光强度
let sound: BABYLON.Sound | null = null;
let light: BABYLON.HemisphericLight | null = null;
let tgcValue = '';

// 交易相关数据
const tradeModalVisible = ref(false); // 控制交易弹窗显示
const tradeColor = ref('blue'); // 交易颜色
const to = ref(undefined); // 交易对象
const tradeAmount = ref(0); // 交易金额

// 新增密码相关数据
const passwordModalVisible = ref(false); // 控制密码弹窗显示
const password = ref(''); // 用户输入的密码
const pendingTradeData = ref(null); // 保存待确认的交易数据

const objectList = ref([
  {
    key: '1',
    description: '红色球体',
    designer: '小红',
    code: `
const sphere = BABYLON.MeshBuilder.CreateSphere("redSphere", { diameter: 2 }, scene);
sphere.position = new BABYLON.Vector3(0, 4.1, 0);
const sphereMaterial = new BABYLON.StandardMaterial("sphereMaterial", scene);
sphereMaterial.diffuseColor = new BABYLON.Color3(1, 0, 0);
sphere.material = sphereMaterial;`
  },
  {
    key: '2', 
    description: '蓝色立方体',
    designer: '小红',
    code: `
const box = BABYLON.MeshBuilder.CreateBox("blueBox", { size: 2 }, scene);
box.position = new BABYLON.Vector3(0, 4.1, 0);
const boxMaterial = new BABYLON.StandardMaterial("boxMaterial", scene);
boxMaterial.diffuseColor = new BABYLON.Color3(0, 0, 1);
box.material = boxMaterial;`
  }
]);

// 广场物体列表
const publicObjectList = ref([
  {
    key: 'p1',
    description: '绿色圆柱体',
    designer: '小明',
    code: `
const cylinder = BABYLON.MeshBuilder.CreateCylinder("greenCylinder", { height: 3, diameter: 1.5 }, scene);
cylinder.position = new BABYLON.Vector3(0, 4.1, 0);
const cylinderMaterial = new BABYLON.StandardMaterial("cylinderMaterial", scene);
cylinderMaterial.diffuseColor = new BABYLON.Color3(0, 1, 0);
cylinder.material = cylinderMaterial;`
  },
  {
    key: 'p2',
    description: '黄色圆环',
    designer: '小李',
    code: `
const torus = BABYLON.MeshBuilder.CreateTorus("yellowTorus", { diameter: 3, thickness: 0.5 }, scene);
torus.position = new BABYLON.Vector3(0, 4.1, 0);
const torusMaterial = new BABYLON.StandardMaterial("torusMaterial", scene);
torusMaterial.diffuseColor = new BABYLON.Color3(1, 1, 0);
torus.material = torusMaterial;`
  }
]);

// 表格列定义
const objectColumns = [
  {
    title: '物体描述',
    dataIndex: 'description',
    key: 'description',
    width: '40%'
  },
  {
    title: '设计者',
    dataIndex: 'designer', 
    key: 'designer',
    width: '30%'
  },
  {
    title: '操作',
    key: 'operation',
    width: '30%'
  }
];

// 广场表格列定义（与我的创意相同）
const publicObjectColumns = [
  {
    title: '物体描述',
    dataIndex: 'description',
    key: 'description',
    width: '40%'
  },
  {
    title: '设计者',
    dataIndex: 'designer', 
    key: 'designer',
    width: '30%'
  },
  {
    title: '操作',
    key: 'operation',
    width: '30%'
  }
];

// 使用广场物体的方法
const usePublicObject = (record) => {
  if (globalScene) {
    try {
      // 清除位于特定位置(0, 4.1, 0)的物体
      const targetPosition = new BABYLON.Vector3(0, 4.1, 0);
      const positionTolerance = 0.1; // 位置容差，防止浮点数精度问题
      
      globalScene.meshes.forEach(mesh => {
          // 检查物体是否在目标位置附近
          if (Math.abs(mesh.position.x - targetPosition.x) < positionTolerance &&
              Math.abs(mesh.position.y - targetPosition.y) < positionTolerance &&
              Math.abs(mesh.position.z - targetPosition.z) < positionTolerance) {
              // 不删除地面、天空盒等系统关键物体
              if (!mesh.name.includes('ground') && 
                  !mesh.name.includes('skyBox') &&
                  !mesh.name.includes('support') && 
                  !mesh.name.includes('frame') &&
                  !mesh.name.includes('screen') &&
                  !mesh.name.includes('house') &&
                  !mesh.name.includes('roof') &&
                  !mesh.name.includes('label')) {
                  mesh.dispose();
              }
          }
      });
      
      // 创建一个安全的执行环境，传入与useObject相同的参数
      const fn = new Function('scene', 'BABYLON', 'tgcValue', 'username', record.code);
      fn(globalScene, BABYLON, tgcValue, username);
      message.success('成功使用广场物体');
      console.log('广场物体代码已执行:', record.code);
    } catch (error) {
      console.error('执行广场物体代码出错:', error);
      message.error('使用广场物体失败: ' + error.message);
    }
    objectModalVisible.value = false;
  } else {
    console.error('场景未初始化');
  }
};

// 更新环境光强度的方法
const updateLightIntensity = () => {
  if (light) {
    light.intensity = lightIntensity.value;
  }
};

// 音乐相关变量
let currentMusic = null; // 当前播放的音乐
let isNearDengzi = false;  // 是否接近灯子
let isNearDengzi1 = false;  // 是否接近灯子
let isNearDengzi2 = false;  // 是否接近灯子
const triggerDistance = 3.0; // 触发距离

let globalScene = null;
// 音乐列表
const musicUrls = [
    "/music/aimusic1.wav",
    "/music/aimusic2.wav", 
    "/music/aimusic3.wav",
];

const musicUrls1 = [
    "/music/boke1.mp3",
    "/music/boke2.mp3", 
    "/music/boke3.mp3",
];

// 随机播放音乐
const playRandomMusic = (scene, musicUrls) => {
    if (currentMusic) {
        currentMusic.stop();
        currentMusic.dispose();
    }
    
    const randomIndex = Math.floor(Math.random() * musicUrls.length);
    currentMusic = new BABYLON.Sound("music", musicUrls[randomIndex], scene, () => {
        console.log("音乐加载完成，开始播放");
    }, {
        loop: false,
        autoplay: true,
        volume: 0.5
    });
    
    // 监听音乐结束事件，播放下一首
    currentMusic.onended = () => {
        if (isNearDengzi) {
            setTimeout(() => playRandomMusic(scene, musicUrls), 1000); // 1秒后播放下一首
        }
    };
};
// 停止音乐
const stopMusic = () => {
    if (currentMusic) {
        currentMusic.stop();
        currentMusic.dispose();
        currentMusic = null;
        console.log("音乐已停止");
    }
};

// 检查距离的函数
const checkDistanceToTargetPosition = (playerPosition, targetPosition, distance) => {
    const dx = playerPosition.x - targetPosition.x;
    const dy = playerPosition.y - targetPosition.y;
    const dz = playerPosition.z - targetPosition.z;
    return Math.sqrt(dx * dx + dy * dy + dz * dz) <= distance;
};


// 生命周期
onMounted(async () => {
    const userInfo = await api.get('userinfo');
    tgcValue = VueCookies.get("tgc");
    username.value = userInfo.user.username;
    userId.value = userInfo.user.id;
    blue.value = userInfo.user.blue;
    red.value = userInfo.user.red;
    
    if (!canvasRef.value) return;

    const engine = new BABYLON.Engine(canvasRef.value, true);
    const scene = new BABYLON.Scene(engine);
    globalScene = scene;

    const camera = new BABYLON.ArcRotateCamera(
        "camera",
        -Math.PI / 2, 
        Math.PI / 2.5, 
        10, // 减少距离，更近跟随
        new BABYLON.Vector3(0, 1, -60), // 初始跟随位置
        scene
    );
    camera.attachControl(canvasRef.value, true);
    
    // 创建环境光
    light = new BABYLON.HemisphericLight("light", new BABYLON.Vector3(0, 1, 0), scene);
    light.intensity = lightIntensity.value; // 初始化光强度

    eval(selfobject.value);
    


    //地面，大面和小地面
    groundset(BABYLON, scene);
    
    //天空盒
    skyboxset(BABYLON, scene);


    // audioEngine = await BABYLON.Engine.audioEngine; // 获取音频引擎
    // sound = new BABYLON.Sound("name", "/img/specrte.mp3", scene, null, {
    //     loop: true,
    //     autoplay: true // 修改为自动播放
    // });
    
    //房子
    faceUV(BABYLON, scene);
    
    peopleset(BABYLON, scene); 

    // tree 和其他场景元素也移出循环
    // tree
    treeset(BABYLON, scene);
    
    // UFO 精灵和喷泉
    ufoandfountain(BABYLON, scene);

    //路灯
    lampLightset(BABYLON, scene);
    
    // 创建半圆形大门
    createSemicircleGate(BABYLON, scene);

    //老板
    laobanset(BABYLON, scene);
    
    carset(BABYLON, scene);

    // 添加屏幕
    createScreen(BABYLON, scene);

    // 添加视频屏幕
    createVideoScreen(BABYLON, scene);
    
    //添加围栏
    weilancreate(BABYLON, scene);
    
    // 添加dengzi.glb模型
    BABYLON.SceneLoader.ImportMesh(
        "",
        "/img/",
        "dengzi.glb",
        scene,
        (meshes, particleSystems, skeletons, animationGroups) => {
            if (meshes.length > 0) {
                const dengzi = meshes[0];
                dengzi.position = new BABYLON.Vector3(-20, 0.1, -20);
                dengzi.scaling = new BABYLON.Vector3(1.5, 1.5, 1.5);
                dengzi.rotation = new BABYLON.Vector3(0, 0, 0);
                 

                const clonedDengzi1 = dengzi.clone(`dengzi2`);
                clonedDengzi1.position = new BABYLON.Vector3(20, 0.1, -20);

                // const clonedDengzi2 = dengzi.clone(`dengzi3`);
                // clonedDengzi2.position = new BABYLON.Vector3(20, 0.1, 20);

                const clonedDengzi3 = dengzi.clone(`dengzi4`);
                clonedDengzi3.position = new BABYLON.Vector3(0, 0.1, 0);
                clonedDengzi3.scaling = new BABYLON.Vector3(3, 3, 3);
            
            }
        }
    );

    //音乐模型
    BABYLON.SceneLoader.ImportMesh(
        "",
        "/img/",
        "music.glb",
        scene,
        (meshes, particleSystems, skeletons, animationGroups) => {
            if (meshes.length > 0) {
                const dengzi = meshes[0];
                dengzi.position = new BABYLON.Vector3(-20, 2.1, -20);
                dengzi.scaling = new BABYLON.Vector3(0.6, 0.6, 0.6);
                dengzi.rotation = new BABYLON.Vector3(0, Math.PI/2, 0);
            }
        }
    );

    BABYLON.SceneLoader.ImportMesh(
        "",
        "/img/",
        "say.glb",
        scene,
        (meshes, particleSystems, skeletons, animationGroups) => {
            if (meshes.length > 0) {
                const dengzi = meshes[0];
                dengzi.position = new BABYLON.Vector3(20, 2, -20);
                dengzi.scaling = new BABYLON.Vector3(0.6, 0.6, 0.6);
                dengzi.rotation = new BABYLON.Vector3(0, Math.PI/2, 0);
            }
        }
    );



    let people = null;
    let peopleAnimGroup = null;
    BABYLON.SceneLoader.ImportMesh(
        "",
        "/img/",
        "walking.glb",
        scene,
        (meshes, particleSystems, skeletons, animationGroups) => {
        if (meshes.length > 0) {
            people = meshes[0];
            people.position = new BABYLON.Vector3(0, 0, -50);
            people.scaling = new BABYLON.Vector3(1, 1, 1);
            people.rotation = new BABYLON.Vector3(0, Math.PI, 0); // 转身180度
            // 假设只有一个动画组
            if (animationGroups && animationGroups.length > 0) {
                peopleAnimGroup = animationGroups[0];
                peopleAnimGroup.stop();
            }
        }
        }
    );
    const keys = { w: false, s: false, a: false, d: false };
    const moveSpeed = 0.1;

    // 检查是否有移动按键被按下
    const isMoving = () => {
        return keys.w || keys.s || keys.a || keys.d;
    }


    const updatePeopleAnimation = () => {
        if (peopleAnimGroup) {
            if (isMoving()) {
                if (!peopleAnimGroup.isPlaying) {
                peopleAnimGroup.play(true);
                }
            } else {
                if (peopleAnimGroup.isPlaying) {
                peopleAnimGroup.pause();
                }
            }
        }
    }

  window.addEventListener('keydown', (evt) => {
    switch(evt.key.toLowerCase()) {
      case 's': keys.w = true; break;
      case 'w': keys.s = true; break;
      case 'd': keys.a = true; break;
      case 'a': keys.d = true; break;
    }
    updatePeopleAnimation();
  });
  window.addEventListener('keyup', (evt) => {
    switch(evt.key.toLowerCase()) {
      case 's': keys.w = false; break;
      case 'w': keys.s = false; break;
      case 'd': keys.a = false; break;
      case 'a': keys.d = false; break;
    }
    updatePeopleAnimation();
  });
   
    const targetPosition = new BABYLON.Vector3(-20, 0.1, -20);
    const targetPosition1 = new BABYLON.Vector3(20, 0.1, -20);
    const targetPosition2 = new BABYLON.Vector3(0, 0.1, 0);
    engine.runRenderLoop(() => {

        // 键盘控制people.obj移动
        if (people) {
            let moveX = 0, moveZ = 0;
            if (keys.w) moveZ -= moveSpeed;
            if (keys.s) moveZ += moveSpeed;
            if (keys.a) moveX += moveSpeed;
            if (keys.d) moveX -= moveSpeed;
            
            // 应用移动
            people.position.x += moveX;
            people.position.z += moveZ;
            
            // 设置人物朝向移动方向
            if (moveX !== 0 || moveZ !== 0) {
                const angle = Math.atan2(moveX, moveZ);
                people.rotation.y = angle;
            }
            
            // 相机跟随人物
            camera.setTarget(people.position);
            // 检查与凳子的距离
            const wasNearDengzi = isNearDengzi;
            isNearDengzi = checkDistanceToTargetPosition(people.position, targetPosition, triggerDistance);
            
            // 距离状态改变时触发音乐控制
            if (isNearDengzi && !wasNearDengzi) {
                // 刚进入触发范围
                console.log("进入凳子附近，开始播放音乐");
                playRandomMusic(scene, musicUrls);
            } else if (!isNearDengzi && wasNearDengzi) {
                // 刚离开触发范围
                console.log("离开凳子附近，停止播放音乐");
                stopMusic();
            }

            const wasNearDengzi1 = isNearDengzi1;
            isNearDengzi1 = checkDistanceToTargetPosition(people.position, targetPosition1, triggerDistance);
            
            // 距离状态改变时触发音乐控制
            if (isNearDengzi1 && !wasNearDengzi1) {
                // 刚进入触发范围
                console.log("进入凳子附近，开始播放音乐");
                playRandomMusic(scene, musicUrls1);
            } else if (!isNearDengzi1 && wasNearDengzi1) {
                // 刚离开触发范围
                console.log("离开凳子附近，停止播放音乐");
                stopMusic();
            }

            const wasNearDengzi2 = isNearDengzi2;
            isNearDengzi2 = checkDistanceToTargetPosition(people.position, targetPosition2, 5.0);
            
            // 距离状态改变时触发音乐控制
            if (isNearDengzi2 && !wasNearDengzi2) {
                // 刚进入触发范围
                objectModalVisible.value=true;
                getobjlist()
            } else if (!isNearDengzi2 && wasNearDengzi2) {
                // 刚离开触发范围
                console.log("离开凳子附近，停止播放音乐");
                
            }
        }
        scene.render();
    });
});

const getobjlist = async() => { 
    const res = await api.get('getShare')
    objectList.value = res.list.filter(item => item.designer === username.value);
    publicObjectList.value = res.list.filter(item => item.shared);
}

const generateObject = async() => {
    loading.value = true;
    const res = await api.post('create',{prompt: objectDescription.value, description: description.value, designer: username.value}) 
    let cleanCode = res.code.replaceAll('\\"', '"').replaceAll('#', '"');
    useObject({code: cleanCode})
    loading.value = false;
}

const closeObjectModal = () => {
    objectModalVisible.value = false;
    objectDescription.value = '';
    description.value = '';
}

const useObject = (row) => {
    try {
        // 更新 selfobject 的值
        selfobject.value = row.code;
        
        // 在场景中执行代码，创建物体
        if (globalScene) {
            // 清除位于特定位置(0, 4.1, 0)的物体
            const targetPosition = new BABYLON.Vector3(0, 4.1, 0);
            const positionTolerance = 0.1; // 位置容差，防止浮点数精度问题
            
            globalScene.meshes.forEach(mesh => {
                // 检查物体是否在目标位置附近
                if (Math.abs(mesh.position.x - targetPosition.x) < positionTolerance &&
                    Math.abs(mesh.position.y - targetPosition.y) < positionTolerance &&
                    Math.abs(mesh.position.z - targetPosition.z) < positionTolerance) {
                    // 不删除地面、天空盒等系统关键物体
                    if (!mesh.name.includes('ground') && 
                        !mesh.name.includes('skyBox') &&
                        !mesh.name.includes('support') && 
                        !mesh.name.includes('frame') &&
                        !mesh.name.includes('screen') &&
                        !mesh.name.includes('house') &&
                        !mesh.name.includes('roof') &&
                        !mesh.name.includes('label')) {
                        mesh.dispose();
                    }
                }
            });
            
            // 创建一个函数来执行代码，并传入 scene 和 BABYLON
            const executeCode = new Function('scene', 'BABYLON', 'tgcValue', 'username', row.code);
            executeCode(globalScene, BABYLON, tgcValue, username);
            
            message.success('物体已添加到场景中');
            console.log('物体代码已执行:', row.code);
        } else {
            console.error('场景未初始化');
            message.error('场景未初始化，无法添加物体');
        }
        
        objectModalVisible.value = false;
    } catch (error) {
        console.error('执行物体代码失败:', error);
        message.error('添加物体失败: ' + error.message);
    }
}

const deleteObject = async(row) => {
    try {
        await api.post('deleteShare',{id: row.id})
        message.success('物体已删除');
        getobjlist()
    } catch (error) {
        console.error('删除物体失败:', error);
        message.error('删除物体失败: ' + error.message);
    }
}

const shareObject = async(row) => {
    try {
        await api.post('shareObject',{id: row.id})
        message.success('物体已分享至广场');
        getobjlist()
    } catch (error) {
        console.error('分享物体失败:', error);
        message.error('分享物体失败: ' + error.message);
    }
}

// 方法
const toggleSound = () => {
    // if (sound && !isPlaying.value) { // 检查声音是否正在播放
    //     sound.pause(); // 暂停音乐
    // } else if (sound) {
    //     sound.play(); // 播放音乐

    // }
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
        if(password.value.length != 6){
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
        message.error(error.response.data.message);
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


