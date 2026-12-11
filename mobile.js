/* =========================================================
   寻迹 · 收纳保质期记录（单机本地版）
   纯前端：localStorage 存储，无任何后端 / 社交 / 云端功能
   ========================================================= */
(function () {
  'use strict';

  /* ---------------- 常量 ---------------- */
  var APP_VERSION = '2.99.21';
  var DB_KEY = 'organizer_local_v2';
  var PREF_KEY = 'organizer_pref_v2';
  var HISTORY_KEY = 'organizer_search_history_v2';
  var ALERT_KEY = 'organizer_alert_deleted_v2';
  var LOCATOR_KEY = 'organizer_locator_share_v1';
  var LOCATOR_API_KEY = 'organizer_locator_api_v1';
  var DEVICE_BIND_KEY = 'organizer_device_bind_v1';
  var DEVICE_API_KEY = 'organizer_device_api_v1';
  var LEAVE_ALERT_KEY = 'organizer_leave_alert_v1';
  var MAP_PROVIDER_KEY = 'organizer_map_provider_v1';
  var AUTH_KEY = 'organizer_auth_v1';
  var PASSWORD_KEY = 'organizer_password_v1';
  var TUTORIAL_KEY = 'organizer_tutorial_v1';
  var DEFAULT_LOCATOR_LINK = 'https://vipapi.18gps.net//CheTT/CheTTgetPosition.aspx?id=2bf0e41e-fd9a-49d6-a697-8978ef5572db&lang=cn';
  var OLD_LOCATOR_ID = '7c730550-a968-49ab-a054-4578cd7a571c';
  var DEFAULT_LOCATOR_API = 'https://twilight-butterfly-f2a8.xieta1371.workers.dev';
  var LOCATOR_DIRECT_OBJ = '482db427-68d2-4d53-85cb-3c55fd4dfa81';
  var DEFAULT_DEVICE_NO = '672305585540';
  var DEFAULT_DEVICE_PWD = '123456';
  var DEFAULT_DEVICE_API = 'https://device-api.xieta1371.workers.dev';
  var DEFAULT_MAP_POINT = { lat: 39.9087, lng: 116.3975 };

  var APP_VERSION_CHANGELOG = [
    { version: '2.99.21', date: '2026-12-11', title: '定位链接更新', items: [
      '更新失效的设备定位分享链接，并自动清除旧链接缓存，确保设备位置正常显示'
    ] },
    { version: '2.99.21', date: '2026-12-10', title: '定位地图优化', items: [
      '首次获取手机定位后地图自动居中到当前位置，不再停留在设备/默认位置'
    ] },
    { version: '2.99.20', date: '2026-12-09', title: '设备在线状态显示', items: [
      '在线标记移到设备名称右侧，在线时绿色、离线时灰色',
      '根据设备最新上报时间自动判断在线或离线状态（10 分钟内为在线）'
    ] },
    { version: '2.99.18', date: '2026-12-09', title: '引导框与设备面板排版优化', items: [
      '新手引导最后一步底部导航高亮框与顶部面板左右对齐，并上移露出完整底边线框',
      '所有弹层标题（设备、声音自定义、排序规则等）统一加大字号',
      '设备面板中设备名称加大，设备编号与「已绑定」保持同一行不再换行'
    ] },
    { version: '2.99.17', date: '2026-12-08', title: '修复蓝牙搜索', items: [
      '改为列出所有附近蓝牙设备，解决 JDY-08 因广播包不含服务 UUID 而被过滤、搜索不到设备的问题'
    ] },
    { version: '2.99.17', date: '2026-12-08', title: '蓝牙语音播报', items: [
      '声音页面新增蓝牙语音播报：安卓 Chrome 可直接连接 JDY-08 模块，点按按钮播放对应提示音',
      '支持 9 条指令：花花唤醒 / 找钥匙 / 懒羊羊 / 记录位置 / 播报清单 / 花花再见 / 乐乐唤醒 / 乐乐再见 / 懒羊羊再见'
    ] },
    { version: '2.99.15', date: '2026-12-07', title: '地图清晰度优化', items: [
      '定位精度圈仅在误差不超过150米且精度较高时显示，并大幅降低填充透明度，避免地图上出现大片糊状覆盖',
      '联动页地图增加饱和度与对比度，画面更清晰'
    ] },
    { version: '2.99.14', date: '2026-12-07', title: '导航细节调整', items: [
      '删除设备绿色按钮右侧的小箭头',
      '放大并水平垂直居中全览图标，增加导航顶部两个卡片之间的间距',
      '底部栏改为高德式：默认显示剩余公里和预计到达时间，移动地图后显示继续导航，全览可切换为取消全览',
      '语音播报增加提示音反馈，圆形按钮图标居中对齐'
    ] },
    { version: '2.99.13', date: '2026-12-07', title: '导航界面与联动页优化', items: [
      '联动页地图铺满到灰色分隔线，去掉设备栏上方的白色留白，设备抽屉按钮改为绿色',
      '修复路线起点与手机定位图标重叠的问题，只保留终点标记',
      '修复导航结束后地图无法再次打开的问题，关闭全屏地图时会重建小地图',
      '导航页改为白色卡片布局与绿色按钮，新增随电子罗盘旋转的方位扇形和箭头',
      '导航地图支持双指旋转、缩放和拖动查看，拖动后停止自动跟随，可点继续导航回到当前位置',
      '导航时显示当前位置到目的地的红色直线，并显示已行走距离、已用时、剩余距离和预计到达时间'
    ] },
    { version: '2.99.12', date: '2026-12-07', title: '全屏实时导航界面', items: [
      '物品导航改为直接进入全屏路线规划页，目标固定为已绑定设备，不再显示本地收纳物品列表',
      '新增全屏导航界面：大转向箭头、多少米后转向、剩余距离/时间、预计到达时间',
      '新增浏览器语音播报、语音开关、回到当前位置、路线全览与结束导航',
      '按实时位置更新进度，偏离路线自动重算，完成后自动提示到达'
    ] },
    { version: '2.99.8', date: '2026-12-03', title: '删除划掉的你好寻迹别名', items: [
      '删除划掉的 Hello Xunji 英文别名，保留中文你好寻迹和其他唤醒词',
      '版本号更新到 2.99.8'
    ] },
    { version: '2.99.7', date: '2026-12-03', title: '修正唤醒词删除范围', items: [
      '只删除划掉的英文别名唤醒词，保留寻迹、小寻、喂寻迹、懒羊羊、花花、乐乐、寻迹寻迹和你好寻迹',
      '旧数据仅清理被划掉的英文别名',
      '版本号更新到 2.99.7'
    ] },
    { version: '2.99.6', date: '2026-12-03', title: '唤醒词与登录页调整', items: [
      '删除常用唤醒词中的寻迹寻迹、懒羊羊、花花、乐乐、寻迹和喂寻迹，旧数据也会自动清理',
      '声音自定义页新建输入框的按钮改为删除，底部保存会同时保存新建内容',
      '登录页在登录并继续下方新增忘记密码入口',
      '忘记密码会清除本机账号并进入注册页',
      '版本号更新到 2.99.6'
    ] },
    { version: '2.99.5', date: '2026-12-02', title: '恢复跳转高德导航', items: [
      '物品导航恢复为打开高德地图导航到物品当前位置',
      '移除 App 内导航提示条和导航控制按钮',
      '仅保留高德地图作为导航来源',
      '版本号更新到 2.99.5'
    ] },
    { version: '2.99.4', date: '2026-12-02', title: 'App 内高德导航界面', items: [
      '恢复高德导航式全屏界面，但完全在 App 内呈现，不跳转外部页面',
      '顶部显示下一步转向、距离和剩余时间，底部提供退出与全览',
      '地图继续使用高德真实路径规划路线',
      '版本号更新到 2.99.4'
    ] },
    { version: '2.99.3', date: '2026-12-02', title: '修复真实导航路线', items: [
      '修复路线规划插件未就绪时误画直线的问题',
      '强制等待高德步行 / 驾车路径规划插件加载完成后再请求路线',
      '规划失败时不再显示穿过水域的假路线，仅提示网络错误',
      '删除地图上多余的文字导航面板',
      '版本号更新到 2.99.3'
    ] },
    { version: '2.99.2', date: '2026-12-02', title: 'App 内导航面板', items: [
      '高德导航路线信息直接显示在 App 地图内，不再跳转到外部页面',
      '导航面板显示全程距离、预计时间和前三条转向提示',
      '可随时关闭本地导航并清除地图路线',
      '版本号更新到 2.99.2'
    ] },
    { version: '2.99.1', date: '2026-12-02', title: '真实高德导航路线', items: [
      '物品导航改为调用高德步行 / 驾车路径规划，显示真实道路路线',
      '远距离自动使用驾车路线，短距离使用步行路线',
      '路线规划失败时自动回退为直线参考线',
      '版本号更新到 2.99.1'
    ] },
    { version: '2.99', date: '2026-12-02', title: '地图简化与图标选择优化', items: [
      '删除“选择地图”入口，只使用高德地图',
      '物品导航改为在当前页面地图绘制本地路线，不再跳转高德',
      '图标选择标题支持英文，18 个图案改为三排显示',
      '地图定位标记只保留图标，删除下方圆点',
      '版本号更新到 2.99'
    ] },
    { version: '2.98', date: '2026-11-30', title: '黑白默认与寻迹语音唤醒', items: [
      '黑白主题改为默认并排在颜色选项第一位，暖白移到第二位',
      '修正英文界面字体粗细第三项仍显示中文的问题',
      '语音呼唤改为持续聆听，喊“寻迹寻迹”后回应“我在”',
      '说“帮我找手机”“手机在哪里”或英文 Find my phone 时发出更大提示音，方便寻找手机',
      '版本号更新到 2.98'
    ] },
    { version: '2.97', date: '2026-11-30', title: '中文界面语言统一', items: [
      '中文模式下英文唤醒词显示为对应中文，英文模式仍显示英文说法',
      '语音识别错误码改为中文说明，不再直接显示 service-not-allowed 等英文代码',
      '语音搜索与呼唤失败的提示统一使用中文本地化文案',
      '版本号更新到 2.97'
    ] },
    { version: '2.96', date: '2026-11-30', title: '真实 AI 识别与呼叫手机增强', items: [
      'AI 识别物品名称改为浏览器端图像识别模型，可识别照片中的常见物品，失败时回退文件名识别',
      '声音页新增呼叫手机按钮，点击或说“手机在哪里”即大声回应并显示呼叫弹窗',
      '唤醒词补充英文说法，手机在哪里问答支持中英文，回应跟随当前界面语言',
      '修正英文界面“通用设置：新物品默认使用”等中英混杂文案，语言选项完整本地化',
      '版本号更新到 2.96'
    ] },
    { version: '2.95', date: '2026-11-30', title: '英文补全、退出登录与绑定流程完善', items: [
      '英文界面剩余中文全部补全，提示音状态与呼叫弹窗同步显示英文',
      '设置页退出登录改为真正清除登录状态并返回登录页',
      '新建绑定与修改绑定拆分为两个独立流程，修改绑定可选物品并保留原信息，按钮改为更新绑定',
      '唤醒词新增懒羊羊、花花、乐乐，声音预设新建支持输入并保存，呼唤提示音增大并增加呼叫弹窗',
      '拍照图片点击可放大查看，桌面图标统一使用 App 图标',
      '版本号更新到 2.95'
    ] },
    { version: '2.94', date: '2026-11-30', title: '英文文案补全与主题默认调整', items: [
      '设备面板、绑定弹窗、设置选项、通知中心全部补全英文文案',
      '系统更新日志英文界面改为完整英文显示',
      '新手引导第一步高亮框对齐“设备”文字',
      '暖白改为系统默认主题并排在颜色选项第一位，黑白主题改为纯白背景',
      '版本号更新到 2.94'
    ] },
    { version: '2.93', date: '2026-11-30', title: '引导层级与标记修正', items: [
      '新手引导弹窗提升到最高层级，不再被地图按钮、状态文字和设备面板遮挡',
      '设备抽屉文字居中，左右间距一致',
      '删除手机标记下方的“我的手机”文字，0 米时地图只显示一个圆点',
      '英文界面账号显示为 Account，密码显示为 Password',
      '版本号更新到 2.93'
    ] },
    { version: '2.92', date: '2026-11-30', title: '图标与配色更新', items: [
      '“选择地图”移除百度地图，只保留高德地图与腾讯地图',
      '应用图标、PWA 图标与登录页 Logo 改为新的定位麦克风图案',
      '整体配色改为奶油底色、暖棕文字与青绿 / 紫色点缀，适配新图标',
      '版本更新到 2.92'
    ] },
    { version: '2.91', date: '2026-11-30', title: '账号输入调整', items: [
      '删除登录注册页所有人都会看到的演示账号提示',
      '账号输入改为手机号或邮箱，并增加格式校验',
      '版本号更新到 2.91'
    ] },
    { version: '2.90', date: '2026-11-30', title: '登录注册与页面内气泡引导', items: [
      '首次进入需登录或注册，注册完成后自动进入新手引导',
      '使用指南改为页面内气泡高亮引导，边看 App 边学，支持跳过与分步回看',
      '新增 9 步图文引导，覆盖设备地图、声音呼唤、逐物品自定义与设置',
      '版本号更新到 2.90'
    ] },
    { version: '2.89', date: '2026-11-30', title: '双定位坐标与使用指南更新', items: [
      '修正设备标记被放到手机坐标的问题，手机与设备现在分别使用各自 GPS 坐标',
      '距离不为 0 米时两个标记独立显示，距离 0 米时才部分重叠',
      '按当前三栏版本重新生成使用指南，并补充中英文说明',
      '修正百度地图瓦片检测，失败时提供详细 Referer 指引和手动备用地图'
    ] },
    { version: '2.88', date: '2026-11-30', title: '英文界面地图按钮翻译', items: [
      '英文界面右上角的“地图 / 卫星”切换改为 Map / Satellite',
      '版本号更新到 2.88'
    ] },
    { version: '2.87', date: '2026-11-29', title: '双标记坐标规则修正', items: [
      '定位距离不为 0 米时，手机与物品标记按各自 GPS 坐标显示，不再人为偏移',
      '距离为 0 米时，物品标记上移一点，与手机标记部分重叠',
      '版本号更新到 2.87'
    ] },
    { version: '2.86', date: '2026-11-29', title: '地图标记与逐物品声音自定义', items: [
      '隐藏地图 POI 蓝色文字，保留手机与设备自定义标签',
      '定位距离不为 0 米时自动分离两个标记，避免图标重叠',
      '已保存物品逐项支持独立自定义唤醒词、回复、音色、欢迎与退出语音',
      '声音自定义页增加返回入口与当前物品提示'
    ] },
    { version: '2.85', date: '2026-11-26', title: '百度原图与声音交互优化', items: [
      '百度地图保持原地图，不再自动跳高德；失败时提示检查 Referer 白名单并可重试',
      '跨端地图显示手机与设备双定位，苹果/安卓/PC 使用浏览器定位权限',
      '呼唤物品标题放大，输入框旁增加保存按钮',
      '声音自定义支持新建常用唤醒词/回复，试听与保存位置互换',
      '通知中心改为定位移动提醒；底部我的改为设置；新增手机在哪里语音问答'
    ] },
    { version: '2.84', date: '2026-11-26', title: '设备把手与手机定位气泡修复', items: [
      '恢复设备底部白色方框，隐藏未打开弹层产生的白条',
      '手机定位增加“我的手机”蓝色气泡并延迟重挂载确保显示',
      '备用地图实例冲突修复，切换地图源时清空旧实例',
      '版本号更新到 2.84'
    ] },
    { version: '2.83', date: '2026-11-26', title: '百度回退与地图细节调整', items: [
      '百度地图瓦片尺寸检测失败时 1.2 秒内切换高德',
      '恢复地图小猫设备标记，手机标签仅表示用户定位',
      '删除全屏地图按钮',
      '导航物品文字放大、灰字拉开间距，设备把手改为细线'
    ] },
    { version: '2.82', date: '2026-11-26', title: '腾讯定位与百度地图彻底修复', items: [
      '按腾讯官方 DOMOverlay 写法重写手机定位标签，修复腾讯地图无定位',
      '百度地图监听 tilesloaded 事件，瓦片未真正加载立即切换高德地图',
      '版本号更新到 2.82'
    ] },
    { version: '2.81', date: '2026-11-26', title: '声音设置页与地图标记修复', items: [
      '声音自定义从弹窗改为独立页面，长文本使用多行输入框',
      '地图默认标记改为手机小标签',
      '修正腾讯地图手机定位重复坐标转换问题',
      '百度地图瓦片加载失败时自动切换高德地图'
    ] },
    { version: '2.80', date: '2026-11-26', title: '地图浮层与弹窗遮挡修复', items: [
      '地图按钮改为单行，修复弹窗打开时的文字与设备面板遮挡',
      '修正腾讯地图用户定位坐标和切换地图后无法点击的问题',
      '打开查找、绑定、图案等弹窗时自动收起设备面板',
      '我的页删除头像姓名ID，移除设备旁边无作用的小箭头'
    ] },
    { version: '2.79', date: '2026-11-25', title: '全屏地图与声音细节修正', items: [
      '设备页改为全屏地图，设备信息改为底部弹出面板',
      '地图优先显示用户手机 GPS 定位',
      '修正腾讯地图控件/标签并给百度地图增加失败回退',
      '常用回复高亮、点击呼唤、欢迎/退出语音改为呼唤流程播放'
    ] },
    { version: '2.78', date: '2026-11-25', title: '声音自定义与设备电量', items: [
      '声音页只保留置顶呼唤卡片和三个按钮，删除常用物品',
      '新增声音自定义小窗口：唤醒词、回复、音色、欢迎/退出语音、中英识别',
      '绑定设备新增本地 AI 识别物品名称',
      '设备卡片显示可充电定位传声装置电量，版本号更新到 2.78'
    ] },
    { version: '2.77', date: '2026-11-25', title: '声音页精简与地图优化', items: [
      '声音页简化为左对齐普通布局，去掉复杂装饰',
      '修改绑定按钮移入设备卡片操作行',
      '隐藏腾讯/百度地图水印文字并清理 undefined 文案',
      '百度地图切换后延迟刷新，版本号更新到 2.77'
    ] },
    { version: '2.76', date: '2026-11-25', title: '地图常显与声音页焕新', items: [
      '设备页直接显示完整地图，无需先绑定设备',
      '地图默认使用展开后的高度，并移除联动能力板块',
      '声音页重新设计为脉冲声波头图与步骤卡片',
      '我的页删除老年模式、通知时间和提示音，版本号更新到 2.76'
    ] },
    { version: '2.75', date: '2026-11-25', title: '设备页地图与声音自定义', items: [
      '底部三个入口等距排列，声音位于正中，联动文案改为设备',
      '设备页打开即显示地图，物品绑定入口移到设备区下方',
      '声音页新增语音呼唤和可保存的自定义回应声音',
      '版本号从 2.74 更新到 2.75'
    ] },
    { version: '2.74', date: '2026-11-25', title: '导航精简与声音页', items: [
      '底部导航改为联动 / 声音 / 我的，移除首页、分类和加号',
      '新增声音页，呼唤物品时由标签发声回应',
      '我的页移除个人信息板块',
      '版本号从 2.73 更新到 2.74'
    ] },
    { version: '2.73', date: '2026-11-25', title: '地图选项排版优化', items: [
      '“选择地图”弹层从两列改为一排三列，三个选项更对称',
      '顺序调整为高德 / 腾讯 / 百度，默认高德放第一位',
      '选中项继续保持绿底白字，未选中项为浅灰底深灰字'
    ] },
    { version: '2.72', date: '2026-11-25', title: '移除谷歌地图选项', items: [
      '“选择地图”移除谷歌地图，只保留高德 / 百度 / 腾讯三家官方底图',
      '物品导航不再提供谷歌地图入口，避免打开不稳定的替代底图',
      '旧版本保存的谷歌地图选择会自动回退到高德地图'
    ] },
    { version: '2.71', date: '2026-11-25', title: '无卡地图替代', items: [
      '选择谷歌地图时，小窗口和全屏地图改用无 Key 的开放地图底图，不需要 Google 账号或绑定银行卡',
      '谷歌地图导航仍打开 Google Maps；物品标记、手机位置、地图 / 卫星切换和距离状态保持不变',
      '开放地图底图受网络环境影响，国内加载速度可能不如高德 / 百度 / 腾讯'
    ] },
    { version: '2.70', date: '2026-11-25', title: '腾讯地图内嵌接入', items: [
      '选择腾讯地图后，小窗口和全屏地图切换为腾讯官方底图',
      '保留物品照片标记、手机位置标记、地图 / 卫星切换和现有导航逻辑',
      '腾讯地图使用你提供的 JavaScript API Key，未加载时自动回退到高德备用地图'
    ] },
    { version: '2.69', date: '2026-11-25', title: '百度地图内嵌接入', items: [
      '选择百度地图后，小窗口和全屏地图切换为百度官方底图',
      '保留物品照片标记、手机位置标记、地图 / 卫星切换和现有导航逻辑',
      '百度地图使用浏览器端 AK，并通过 Referer 白名单限制调用域名'
    ] },
    { version: '2.68', date: '2026-11-25', title: '地图来源选择', items: [
      '“选择地图”改为设置当前地图来源，默认高德；选中项绿底白字，其他项浅灰底深灰字',
      '当前地图来源会保存到本机，物品导航按所选地图生成导航链接',
      '直接打开百度 / 腾讯 / 谷歌地图导航不需要密钥；若要切换内嵌地图底图才需要各自 JS API Key'
    ] },
    { version: '2.67', date: '2026-11-25', title: '编辑按钮尺寸微调', items: [
      '物品详情右上角“编辑”按钮加大到与新建物品页“保存”按钮一致'
    ] },
    { version: '2.66', date: '2026-11-25', title: '多语言与详情编辑优化', items: [
      '补齐英文界面翻译，到期提醒、联动页、设置页等不再出现中英混杂',
      '拍照预览改为完整显示不裁剪，物品照片支持点击全屏查看',
      '定位请求禁用缓存以提升 iPhone 精度；设备在线标签改为绿底白字',
      '物品详情返回箭头放大，编辑移到右上角，删除底部收起键，物品名称加大',
      '编辑页与新建页区分，右上角按钮改为“更新”；数量增加时可选择显示补货标签'
    ] },
    { version: '2.65', date: '2026-11-25', title: '电脑端定位权限入口', items: [
      '联动页地图信息区新增“开启我的定位 / 重新开启定位”按钮，方便电脑端手动触发浏览器定位权限',
      '定位失败文案改为“允许浏览器定位或开启系统定位服务”，不再只提示手机定位',
      '允许定位后，App 会显示我的位置蓝点并计算与物品的距离；物品位置仍来自设备定位源'
    ] },
    { version: '2.64', date: '2026-11-25', title: '定位与上报时间区分', items: [
      '地图信息区同时显示“定位时间”和“上报时间”，区分设备真实 GPS 时间与最新心跳时间',
      '定位接口解析 heart_time / sys_time，云知行显示的最新时间可以在 App 中看到',
      '两个 Worker 同步返回上报时间字段，重新部署 Worker 后云端路径也能显示'
    ] },
    { version: '2.63', date: '2026-11-25', title: '电脑端定位回退', items: [
      '云端分享码读取失败时，自动回退到手机端同款直连定位，不再只显示“分享码已过期”',
      '电脑端可正常读取物品位置；电脑定位权限只用于“我的位置”和距离，不改变物品定位来源'
    ] },
    { version: '2.62', date: '2026-11-24', title: '绑定弹层文字对齐', items: [
      '“＋ 新建物品”选择框与物品名称输入框文字统一左对齐',
      '填写任意物品名称时都保持左对齐，视觉起点一致'
    ] },
    { version: '2.61', date: '2026-11-24', title: '收起键与按钮微调', items: [
      '绑定弹层底部取消 / 完成按钮高度加大到 52px，点击区域更舒适',
      '删除绑定旁的设备收起键换成首页同款 SVG 下拉箭头，颜色为深灰色',
      '首页收起键颜色改为与旁边排序按钮一致的深灰色，不再使用绿色'
    ] },
    { version: '2.60', date: '2026-11-24', title: '绑定弹层方框统一', items: [
      '绑定设备弹层内所有输入框、选择框、拍照预览框、拍照按钮和底部按钮统一为 46px 高度',
      '拍照图片所在方框与设备号 / 密码输入框等高，页面视觉更整齐'
    ] },
    { version: '2.59', date: '2026-11-24', title: '绑定弹层与分类全部优化', items: [
      '绑定设备标题略微下移，拍照预览框与右侧按钮边框等高对齐',
      '分类页“全部”入口不再跳到首页，仍留在分类导航，顶部标题显示“全部”',
      '分类“全部”列表底部导航继续高亮“分类”，点击底部“首页”才回到真正首页'
    ] },
    { version: '2.58', date: '2026-11-24', title: '标签与弹层细节优化', items: [
      '已过期标签改为紧跟绿色库存标签并列显示，过期物品最多显示分类 / 库存 / 已过期三个标签',
      '物品分类图标改为青绿色，避免与临近过期等其他七个图标颜色重复',
      '绑定设备弹层打开时隐藏被遮挡的地图 / 卫星开关，并压缩标题与内容间距',
      '“一键打开高德地图”改为“一键打开地图”；到期提醒绿色提示按分号分成两行'
    ] },
    { version: '2.57', date: '2026-11-24', title: '物品卡片布局调整', items: [
      '物品卡片基础标签固定为分类、库存、位置，最多三个',
      '已过期物品在卡片右侧单独显示红色“已过期”标签，与基础标签分开且水平对齐',
      '普通物品不再显示临期 / 已开封附加标签，卡片信息更统一'
    ] },
    { version: '2.56', date: '2026-11-24', title: '标签数量与云端地址内置', items: [
      '物品卡片最多显示三个标签：分类、库存、状态优先，位置作为补充标签',
      '云端设备 API 地址内置到程序，绑定和连接设备时用户只需填写设备号与密码 / 分享码',
      '绑定弹层删除“云端 API 地址”输入项，说明文字同步简化'
    ] },
    { version: '2.55', date: '2026-11-24', title: '标签与分类导航优化', items: [
      '删除物品卡片重复的“剩余 X 件”标签，只保留绿色“库存 X 件”',
      '物品卡片新增存放位置与临期 / 过期 / 已开封状态标签',
      '分类筛选、库存总览、分类管理和分类分组页底部导航统一高亮“分类”',
      '库存总览支持点分类查看物品，返回时回到库存总览',
      '“物品分类”改为蓝色文件夹样式图标，与库存总览和底部导航区分',
      '联动页删除电量文字和电量条，设备按钮与联动能力整体上移'
    ] },
    { version: '2.54', date: '2026-11-24', title: '分类图标统一优化', items: [
      '分类页与侧栏图标改为统一线性 SVG，避免 iOS / Android emoji 显示不一致',
      '全部、状态良好、临近过期、已过期、已开封、库存、回收站图标按文字含义重新设计',
      '图标颜色与状态语义对应，物品分类使用四宫格图标，整体更简洁统一'
    ] },
    { version: '2.53', date: '2026-11-24', title: '联动页操作完善', items: [
      '“获取位置”改为“物品导航”，可选物品后跳转高德地图导航到物品位置',
      '隐藏地图左下角高德版权文字，设备按钮压缩并保持居中',
      '离开提醒改为开关式按钮，开启后持续监听位置，距离超过60米显示红色提醒',
      '设备电量改用定位数据里的真实电量，删除假的信号强度；低电量提醒改为物品导航能力',
      '删除绑定改为勾选后确认，支持全选和一键收起设备'
    ] },
    { version: '2.52', date: '2026-11-24', title: '地图标记样式调整', items: [
      '物品标记去掉文字，改为白色圆圈图案 + 蓝点样式',
      '地图上新增用户手机定位标记：白色圆圈手机图案 + 蓝点'
    ] },
    { version: '2.51', date: '2026-11-24', title: '刷新高德脚本与放大备用地图', items: [
      '高德脚本地址加入版本参数，避免浏览器继续使用旧的失败缓存',
      '备用地图窗口高度加大，小窗口地图不再显得很小'
    ] },
    { version: '2.50', date: '2026-11-24', title: '地图失败自动备用', items: [
      '高德官方地图因白名单或未加载失败时，自动切换本地备用地图，不再只显示“地图加载失败”',
      '确认线上实际域名为 ananpaofu.github.io，高德白名单应添加该域名'
    ] },
    { version: '2.49', date: '2026-11-24', title: '接入高德官方地图', items: [
      '内嵌地图改为高德官方 JS API，使用你提供的高德 Key 和安全密钥',
      '地图清晰度、配色和建筑渲染与高德官方页面一致，不再使用非官方栅格瓦片',
      '保留物品照片气泡、实时状态、地图/卫星切换、全屏返回，不加入导航弹窗和广告'
    ] },
    { version: '2.48', date: '2026-11-24', title: '恢复建筑地图与气泡排版', items: [
      '道路瓦片换回带建筑图案的高德样式，17 级已验证有内容，继续放大用已有瓦片缩放',
      '进一步增强地图色彩对比度',
      '物品气泡加宽，图标和文字缩小并留出空间，避免文字挤出白框'
    ] },
    { version: '2.47', date: '2026-11-24', title: '修复放大空白和地图配色', items: [
      '限制瓦片最高可用层级为 17，继续放大会缩放已有瓦片，不再出现空白地图',
      '道路图切换回高德颜色更明显的瓦片样式，并增强饱和度和对比度'
    ] },
    { version: '2.46', date: '2026-11-24', title: '简化地图弹窗', items: [
      '地图内删除白色详细标签，只保留物品照片/图案弹窗',
      '地图下方灰色距离文字后追加物品实时状态（静止 / 移动中）',
      '地图可自由放大缩小，小窗口默认放大一级以显示更具体位置'
    ] },
    { version: '2.45', date: '2026-11-24', title: '标签排版与地图清晰度', items: [
      '实时追踪标签改为固定宽度，四行数据全部显示在白色弹窗方框内，行间距缩小',
      '地图改用更深一级高德瓦片配 128px 显示，文字和道路更清晰',
      '限制最小缩放级别并锁定标签层级，缩放地图时标签不会变形或消失'
    ] },
    { version: '2.44', date: '2026-11-24', title: '修复空白地图与追踪标签', items: [
      '修正高德瓦片地址，地图不再空白；换成已验证可访问的清晰瓦片',
      '删除“物品位置”，标签改为追踪距离 / 状态（静止时长）/ 信号 / 定位四行实时数据',
      '标签内容跟随每次定位刷新变化'
    ] },
    { version: '2.43', date: '2026-11-24', title: '地图清晰度和全屏修复', items: [
      '高德瓦片改用 2 倍图，地图文字、道路和图案更清晰',
      '物品实时标签放大，保留“物品位置”并持续显示距离、状态、时间',
      '修复全屏地图下方仍露出小地图的双层叠加问题，并增加返回按钮'
    ] },
    { version: '2.42', date: '2026-11-24', title: '修复地图加载失败', items: [
      'Leaflet 地图脚本和样式改为随 App 一起部署，不再依赖外部 CDN',
      '解决部分手机网络环境下出现“地图加载失败，请联网后重试”的问题'
    ] },
    { version: '2.41', date: '2026-11-24', title: '纯净实时地图', items: [
      '内嵌地图改成纯地图画布，不再显示邀请好友、新人特权、打车等第三方页面弹窗和广告',
      '物品照片气泡固定在真实坐标上，刷新位置后距离、状态、时间会同步更新，拖动缩放地图时气泡跟随',
      '地图右上角新增“地图 / 卫星”切换，支持原生拖动和缩放'
    ] },
    { version: '2.40', date: '2026-11-24', title: '导航按钮仅全屏显示', items: [
      '小地图和下拉展开地图都会裁掉页面底部的导航选择按钮',
      '只有点“全屏地图”时才显示地图下方的导航选择按钮'
    ] },
    { version: '2.39', date: '2026-11-24', title: '实时定位标签', items: [
      '内嵌地图改为百度标记地图，去掉高德标记页底部的“查看路线 / 去高德导航”弹窗',
      '物品照片气泡增加实时距离、状态和定位时间，刷新位置后会同步变化',
      '地图信息窗口内容也改为实时距离 / 状态 / 时间，不再显示设备编号和加载失败的图片'
    ] },
    { version: '2.38', date: '2026-11-24', title: '高德标记地图', items: [
      '内嵌地图改为高德标记地图，不再显示旧页面里的设备编号和加载失败的图片',
      '取消拖动地图图层的方案，恢复地图原生拖动、缩放和放大缩小按钮，平移时不会出现空白',
      '全屏地图不再放大的物品气泡，改为在顶栏用小头像显示绑定物品'
    ] },
    { version: '2.37', date: '2026-11-24', title: '页面间距与地图拖动', items: [
      '“我的 / 头像框”页内容上移，顶部间距与设备联动一致',
      '删除地图下方说明文字，“获取我的位置”改为“获取位置”；联动卡片整体压缩，更容易看到绑定设备',
      '物品照片气泡与地图页面放入同一可拖动层，拖动地图时气泡一起移动'
    ] },
    { version: '2.36', date: '2026-11-24', title: '联动页精简与物品标识', items: [
      '联动页合并为一张实时地图卡片，删除重复的“物品实时位置”卡片；设备信息显示在地图下方',
      '“重新绑定”改为“删除绑定”，删除后回到未绑定初始页；绑定照片支持直接使用或自由裁剪',
      '地图叠加物品照片 / 动物图标，全屏顶栏压缩为单行；分类图标换成更形象的表情样式',
      '打开联动页会主动请求系统定位权限并展示状态，距离按每部手机自身位置实时计算'
    ] },
    { version: '2.35', date: '2026-11-24', title: '定位地图与地图选择', items: [
      '联动页小窗恢复为设备实时定位地图，与云知行设备定位页面一致，不再显示高德路线页',
      '删除底部“展开”按钮，只保留右上角展开；新增“选择地图”入口，可选择高德 / 百度 / 腾讯 / 谷歌',
      '距离仍按手机当前位置和设备位置实时计算'
    ] },
    { version: '2.33', date: '2026-11-24', title: '设备验证与多地图直开', items: [
      '设备号和密码必须由用户输入并验证正确，验证失败不会显示地图',
      '高德地图加入国内坐标纠偏，全国范围可用；距离用手机当前位置与设备位置实时计算',
      '新增高德 / 百度 / 腾讯 / 谷歌地图直接打开入口；直接打开无需各自密钥，内嵌或调用 API 才需要'
    ] },
    { version: '2.32', date: '2026-11-24', title: '绑定后显示与高德路线图', items: [
      '未绑定设备前不显示设备号和地图；绑定物品后才显示实时位置',
      '地图改为“我的位置 → 物品位置”高德路线，可全屏查看，距离按手机当前位置计算',
      '去掉分享链接输入，设备号和密码默认使用当前固定设备，界面不再显示第三方名称'
    ] },
    { version: '2.31', date: '2026-11-24', title: '每台设备独立分享链接', items: [
      '绑定设备时新增“设备定位分享链接”输入项，每台设备填自己的链接，不再共用内置示例链接',
      '云端返回分享链接给连接的手机，朋友端地图自动对准该设备',
      '明确设备编号和密码是你们自己的绑定凭证，不是商家账号；真正位置来自设备定位分享链接'
    ] },
    { version: '2.30', date: '2026-11-24', title: '云端绑定与分享码', items: [
      '新增 Cloudflare Worker + KV 云端接口：设备绑定只存密码哈希，生成分享码，朋友可用分享码或设备号密码连接',
      'App 填入云端 API 地址后，刷新位置改走云端接口；云端实时解析 内置定位服务 分享页参数并缓存最新位置',
      '机主绑定成功后直接显示分享码；朋友连接后自动显示物品照片和到设备的距离'
    ] },
    { version: '2.29', date: '2026-11-24', title: '分类修复与设备绑定演示', items: [
      '分类管理页可正常上下滑动；全部 / 状态良好 / 已过期等入口改为状态筛选，中文显示中文，全部能看到所有未删除物品',
      '设备联动新增本地绑定流程：选物品或新建、拍照或从相册选图、填设备号和密码，绑定后卡片和地图圆圈显示物品照片',
      '把不支持的“播放声音”改成“查找位置”，响铃需硬件支持，不再误导'
    ] },
    { version: '2.28', date: '2026-11-24', title: '动态定位参数与多地图导航', items: [
      '修复刷新失败：设备定位的 mds 每次打开分享页都会轮换，App 改为实时读取最新参数，不再使用过期值',
      '高德改为从“我的位置”导航到设备；新增百度地图、腾讯地图两种打开方式',
      '新增“查找位置”：获取当前手机位置并计算到设备的实际距离，支持跨城市查看'
    ] },
    { version: '2.27', date: '2026-11-24', title: '实时地图与苹果刷新修复', items: [
      '联动页地图直接嵌入设备定位分享页面，显示与设备定位链接一致的实时地图和物品位置',
      '苹果手机读取位置新增 5 秒超时和 内置定位服务 直连备用，避免一直卡在“正在读取位置”',
      '头像拍照或从相册选图后都可直接使用原图或自定义裁剪'
    ] },
    { version: '2.26', date: '2026-11-23', title: '定位器免配置', items: [
      'Worker 地址和分享链接已内置到 App，打开联动页自动读取真实坐标，用户无需填写任何内容',
      '定位卡片只保留“刷新位置 / 高德打开”，进入页面自动加载'
    ] },
    { version: '2.25', date: '2026-11-23', title: '定位器直显坐标', items: [
      '联动页可填 Cloudflare Worker 地址，直接读取设备定位分享链接的真实经纬度、时间和电量并显示在 App 内',
      '内置 15 天分享链接；点“高德打开”直接用真实坐标定位，用户无需安装设备定位 App'
    ] },
    { version: '2.24', date: '2026-11-23', title: '接入设备定位分享链接', items: [
      '联动页新增“定位器实时位置（设备定位）”：粘贴设备定位生成的 内置定位服务 分享链接即可打开实时位置地图',
      '链接只保存在本机，不需要商家 API、不需要额外费用；分享过期后重新生成链接即可'
    ] },
    { version: '2.23', date: '2026-11-23', title: '全页滚动与分类独立页', items: [
      '所有页面内容超出即可滚动；我的头像下移到与设备联动标题同高',
      '分类字母改为拼音首字母自动识别（哭→K）并按 A-Z 排列；分类点进去为独立分组页，不再跳首页',
      '分类管理添加框移到最上面；主题绿色全部换成更柔和的配色；高德按钮与地图留间距、联动加号加大'
    ] },
    { version: '2.22', date: '2026-11-23', title: '宫格对齐与更新修复', items: [
      '分类页图标和文字改为中心对齐、等距排列；底部只保留“按状态快速查看物品”',
      '首页搜索框占位文字只保留“搜索”；版本弹窗新增“刷新检查更新”，资源加版本号避免浏览器缓存'
    ] },
    { version: '2.21', date: '2026-11-23', title: '分类标题栏对齐设备联动', items: [
      '分类页标题栏移到固定顶部，与设备联动使用同一套 header：相同位置、间距、字体大小与图标颜色，铃铛在右侧'
    ] },
    { version: '2.20', date: '2026-11-23', title: '删除侧栏与标题调整', items: [
      '删除左侧抽屉和首页左上角三条横线按钮，首页顶部标题改为“寻迹”',
      '通知铃铛移到分类页右上角，分类图标左对齐，分类标题与图标样式对齐设备联动'
    ] },
    { version: '2.19', date: '2026-11-23', title: '第二页改为分类导航', items: [
      '第二个标签由“搜索”改为“分类”，图标换成九宫格；页面放全部/状态良好/临期/过期/已开封/库存/回收站/物品分类图标，点按直达',
      '分类页左上角有页面小标题和图标；首页搜索框灰色加深；搜索仍用首页搜索框'
    ] },
    { version: '2.18', date: '2026-11-23', title: '滚动与卡片细节补齐', items: [
      '首页标题栏改为随内容一起滚动，只有底部五个图标固定；我的页/搜索页顶部空白收起，头像上移',
      '照片裁剪入口明确为“自定义裁剪”，只保留自由裁剪一种方式；成就卡面增加等级标与纹理'
    ] },
    { version: '2.17', date: '2026-11-23', title: '搜索、提醒与界面细节', items: [
      '首页搜索框可直接输入搜索，无需跳转第二页；到期提醒改为独立详情页，可返回或删除提醒',
      '语音搜索使用手机麦克风并优化错误提示；新增照片自定义裁剪（直接使用 / 自定义裁剪）',
      '高德地图按钮、我的页方块图标与选中态改为主题绿；成就卡面居中重做、寻迹标题加大',
      '日历清除只取消日期圆圈、取消返回表单；通知时间支持任意分钟；分类按拼音首字母排序',
      '设置与筛选返回上级、编辑页独立无底栏；老年模式图标缩小、字体分档按比例放大'
    ] },
    { version: '2.16', date: '2026-11-23', title: '底部图标加大', items: [
      '五个底部图标和文字加大，当前页高亮为主题色；首页图标下方圆点删除'
    ] },
    { version: '2.15', date: '2026-11-23', title: '折叠、iPhone 适配与快速更新', items: [
      '折叠键现在把物品列表收起为空白，再点展开；iPhone 安全区与底部导航适配',
      'PWA 检测到新版本自动激活刷新，不再需要清站点数据，已保存物品不会丢失',
      '示例物品只在无存档时显示，绝不覆盖之前录入的物品'
    ] },
    { version: '2.14', date: '2026-11-23', title: '联动与我的页可滚动', items: [
      '联动页 / 我的页改为自然下滑，首页和搜索页保持不滚动'
    ] },
    { version: '2.13', date: '2026-11-23', title: '加号位置再微调', items: [
      '底部加号略微下移并缩小，顶部与相邻导航图标对齐'
    ] },
    { version: '2.12', date: '2026-11-23', title: '我的页滚动修复', items: [
      '修复分组全部展开后界面设置 / 功能设置无法下滑和点击的问题'
    ] },
    { version: '2.11', date: '2026-11-23', title: '底部加号对齐', items: [
      '底部绿色加号取消上移，和旁边导航图标水平对齐'
    ] },
    { version: '2.10', date: '2026-11-23', title: '库存标签位置调整', items: [
      '库存方框移到物品标签右侧，改为与标签同排的绿色小胶囊'
    ] },
    { version: '2.09', date: '2026-11-23', title: '通知中心与表单微调', items: [
      '新增通知中心：过期 / 临期 / 库存 / 系统分类与分组展示',
      '我的页可滚动、分组标题可点击收起；新增页字体间距微调',
      '通知时间改为主题色自定义选择器，成功提示改绿色胶囊并延长停留'
    ] },
    { version: '2.08', date: '2026-11-23', title: '氛围背景与实体图标', items: [
      '首页 / 搜索页增加淡绿渐变与气泡装饰，不再冷清',
      '侧栏分类换回实体图标，已开封换成不同样式',
      '搜索 / 联动页保留底部加号，筛选页增加返回键，老年模式放大更多'
    ] },
    { version: '2.07', date: '2026-11-23', title: '图标、示例物品与到期预警', items: [
      '侧栏分类图标加粗并使用更鲜明的配色，首页换成小房子图标',
      '搜索历史默认只显示第一排，可展开收起；示例物品每次刷新自动更新',
      '无照片物品按名称生成主题色线稿图，首页增加到期预警弹窗'
    ] },
    { version: '2.06', date: '2026-11-22', title: '全屏布局与成就装扮', items: [
      '全屏无滚动布局，非首页隐藏加号，普通列表不再出现选择圆圈',
      '成就页一横排等级、卡面 / 头像框 / 动物头像框可解锁',
      '老年模式独立放大全部文字图标，英文界面完整翻译'
    ] },
    { version: '2.05', date: '2026-11-22', title: '表单修复与交互完善', items: [
      '新增页紧凑布局，分类数量单位同排，保存移入标题栏',
      '修复保存后首页不刷新，语音搜索可真实转文字',
      '侧栏图标统一、位置选中高亮、头像可拍照上传'
    ] },
    { version: '2.04', date: '2026-11-22', title: '设置页与多语言', items: [
      '字体大小 / 粗细 / 颜色可调节，支持简中 / 繁中 / 英文',
      '我的页各项可编辑，保留隐藏注册页与新手教程',
      '联动设备支持自定义动物图标，应用更名为寻迹'
    ] },
    { version: '2.03', date: '2026-11-22', title: '表单与分类页面重做', items: [
      '日期选择器改为日历弹层，生产日期与保质期同排',
      '新增物品分类页面、数量单位与存放位置预设'
    ] },
    { version: '2.02', date: '2026-11-22', title: '联动与旧版我的页', items: [
      '恢复设备联动页与高德地图打开按钮',
      '加号直接进入新建，支持多张拍照'
    ] },
    { version: '2.01', date: '2026-11-22', title: '寻迹本地版', items: [
      '彻底移除好友 / 聊天 / 云端，纯单机本地记录',
      '黑白极简界面与分类侧栏'
    ] }
  ];

  var CHANGELOG_EN = {
    '2.99.8': { title: 'Remove crossed-out Hello Xunji alias', items: [
      'Removed the crossed-out Hello Xunji alias while keeping the Chinese wake word and all others',
      'Version updated to 2.99.8'
    ] },
    '2.99.7': { title: 'Corrected wake word removal', items: [
      'Only the crossed-out English aliases were removed; Chinese wake words are kept',
      'Saved data now cleans only those English aliases',
      'Version updated to 2.99.7'
    ] },
    '2.99.6': { title: 'Wake words and login page update', items: [
      'Removed Xunji Xunji, Lazy Sheep, Huahua, Lele, Xunji and Hey Xunji from wake words; old saved data is cleaned too',
      'The new preset row button is now Delete; the bottom Save also saves new preset text',
      'Added a Forgot password link below Sign in on the login page',
      'Forgot password clears the local account and opens registration',
      'Version updated to 2.99.6'
    ] },
    '2.99.5': { title: 'Restored Amap navigation jump', items: [
      'Item navigation opens Amap again to navigate to the item location',
      'Removed the in-app navigation banner and controls',
      'Amap remains the only navigation source',
      'Version updated to 2.99.5'
    ] },
    '2.99.4': { title: 'In-app Amap navigation screen', items: [
      'Restored the Amap-style full-screen navigation screen inside the app with no external jump',
      'Top banner shows the next turn, distance and remaining time; bottom bar offers exit and overview',
      'The map continues to use the real Amap route',
      'Version updated to 2.99.4'
    ] },
    '2.99.3': { title: 'Fixed real navigation route', items: [
      'Fixed a straight line being drawn when the route plugin was not ready',
      'Waits for the Amap walking / driving direction plugin before requesting a route',
      'No longer draws a fake line across water when planning fails; shows a network error instead',
      'Removed the extra text navigation panel from the map',
      'Version updated to 2.99.3'
    ] },
    '2.99.2': { title: 'In-app navigation panel', items: [
      'Amap route details are now shown inside the app map with no external jump',
      'The panel shows total distance, estimated time and the first three turn instructions',
      'Local navigation can be closed at any time to clear the route',
      'Version updated to 2.99.2'
    ] },
    '2.99.1': { title: 'Real Amap navigation route', items: [
      'Item navigation now calls Amap walking / driving directions and draws the real road route',
      'Longer distances use driving directions while shorter distances use walking directions',
      'Falls back to a straight reference line if route planning fails',
      'Version updated to 2.99.1'
    ] },
    '2.99': { title: 'Simplified map and icon picker', items: [
      'Removed Map options; the app now uses Amap only',
      'Item navigation draws a local route on the current map instead of opening Amap',
      'Icon picker title is localized in English and 18 icons now fit in three rows',
      'Map markers keep only the icon and remove the lower dot',
      'Version updated to 2.99'
    ] },
    '2.98': { title: 'Mono default and Xunji voice wake', items: [
      'Mono is now the default theme and first color option; Warm white moved to second',
      'Fixed the English font weight sheet still showing Chinese for the Bold option',
      'Voice calling now keeps listening; say "Xunji Xunji" and the app replies "I am here"',
      'Saying "Find my phone", "Where is my phone" or similar commands plays a louder tone to help locate the phone',
      'Version updated to 2.98'
    ] },
    '2.97': { title: 'Chinese interface consistency', items: [
      'English wake words now display their Chinese equivalents in Chinese mode while staying English in English mode',
      'Speech recognition error codes are shown as Chinese descriptions instead of raw codes such as service-not-allowed',
      'Voice search and calling failures use consistent localized messages',
      'Version updated to 2.97'
    ] },
    '2.96': { title: 'Real AI recognition and call-my-phone upgrade', items: [
      'AI item recognition now uses an in-browser image model for common objects in photos, with filename matching as fallback',
      'Sound page adds a Call my phone button; tapping it or asking "Where is my phone?" replies out loud with a calling popup',
      'English wake words added; phone-location questions work in Chinese and English with replies in the current interface language',
      'Fixed mixed Chinese and English copy such as General settings and localized all language option labels',
      'Version updated to 2.96'
    ] },
    '2.95': { title: 'English cleanup, sign-out and binding flow update', items: [
      'Completed the remaining English copy, including sound status messages and the calling popup',
      'Sign out now clears the local session and returns to the sign-in page',
      'New binding and edit binding are separate flows; editing lets you pick an existing item and keeps its original details, with an Update binding button',
      'Added Lazy Sheep, Huahua and Lele wake words; new presets can be typed and saved; call tone is louder with a visible calling popup',
      'Camera photos can be tapped to enlarge; desktop shortcut uses the App icon',
      'Version updated to 2.95'
    ] },
    '2.94': { title: 'English copy completion and theme defaults', items: [
      'Completed English copy for the device sheet, binding sheet, settings options and notification center',
      'Changelog now shows full English text when the English language is selected',
      'Onboarding step 1 highlight box is aligned with the Devices label',
      'Warm white is now the default theme and first color option; Mono changed to a pure white background',
      'Version updated to 2.94'
    ] },
    '2.93': { title: 'Guide layering and marker fixes', items: [
      'Onboarding popups now stay on top and are no longer covered by map buttons, status text or the device panel',
      'Device drawer text is centered with equal spacing on both sides',
      'Removed the "My phone" text under the phone marker; at 0 m only one dot is shown',
      'English interface shows Account and Password',
      'Version updated to 2.93'
    ] },
    '2.92': { title: 'Icon and color update', items: [
      'Removed Baidu Maps from Map options; only Amap and Tencent Maps remain',
      'App icon, PWA icons and sign-in logo replaced with the new location microphone design',
      'Palette updated to cream background, warm brown text and teal / purple accents',
      'Version updated to 2.92'
    ] },
    '2.91': { title: 'Account input update', items: [
      'Removed the demo account note shown to every user on the sign-in page',
      'Account input changed to phone number or email with format validation',
      'Version updated to 2.91'
    ] },
    '2.90': { title: 'Sign-in, sign-up and in-page guide', items: [
      'Sign-in or sign-up is required on first open; onboarding starts after sign-up',
      'Guide changed to in-page bubble highlights; learn while using the app, with skip and step navigation',
      'Added 9 steps covering device map, voice calling, per-item settings and preferences',
      'Version updated to 2.90'
    ] },
    '2.89': { title: 'Dual-location coordinates and guide', items: [
      'Fixed device marker using phone coordinates; phone and device now use their own GPS coordinates',
      'At non-zero distance markers are independent; at 0 m they partly overlap',
      'Regenerated the guide for the current three-tab layout with Chinese and English text',
      'Fixed Baidu tile detection and added Referer guidance with manual fallback'
    ] },
    '2.88': { title: 'English map button translation', items: [
      'Top-right Map / Satellite switch shows Map / Satellite in English',
      'Version updated to 2.88'
    ] },
    '2.87': { title: 'Marker coordinate rule fix', items: [
      'At non-zero distance phone and item markers use their own GPS coordinates with no manual offset',
      'At 0 m the item marker was moved slightly up to partly overlap the phone marker',
      'Version updated to 2.87'
    ] },
    '2.86': { title: 'Map markers and per-item sound settings', items: [
      'Hid blue POI text on the map while keeping custom phone and device labels',
      'Separated markers at non-zero distance to avoid overlap',
      'Added per-item wake words, replies, voice tone, welcome and exit sounds',
      'Sound settings page added a back button and current item hint'
    ] },
    '2.85': { title: 'Baidu map and sound interaction', items: [
      'Baidu Maps keeps its own map with no auto switch to Amap; failure shows Referer guidance and retry',
      'Phone and device markers on all platforms using browser location permission',
      'Enlarged Call item title and added a save button beside the input',
      'Sound settings support new common wake words / replies and swapped preview / save positions',
      'Notification center changed to location movement alert; bottom tab renamed Settings; added "Where is my phone?" voice answer'
    ] },
    '2.84': { title: 'Device handle and phone marker fix', items: [
      'Restored the white device box and hid the blank bar from closed sheets',
      'Added the "My phone" blue bubble with delayed remount to ensure it shows',
      'Fixed fallback map conflicts by clearing old instances when switching map source',
      'Version updated to 2.84'
    ] },
    '2.83': { title: 'Baidu fallback and map detail changes', items: [
      'Switch to Amap within 1.2 s when Baidu tile size detection fails',
      'Restored cat device marker; phone label represents the user only',
      'Removed the fullscreen map button',
      'Enlarged item navigation text, widened gray-text spacing and changed device handle to a thin line'
    ] },
    '2.82': { title: 'Tencent location and Baidu map fixes', items: [
      'Rewrote the phone marker with the official TMap DOMOverlay pattern to fix missing Tencent location',
      'Baidu map listens to tilesloaded and switches to Amap immediately when tiles fail',
      'Version updated to 2.82'
    ] },
    '2.81': { title: 'Sound settings page and map markers', items: [
      'Sound customization changed from a sheet to a full page with multiline input for long text',
      'Default map marker changed to a small phone label',
      'Fixed duplicate coordinate conversion for the Tencent phone marker',
      'Baidu map auto switched to Amap on tile failure'
    ] },
    '2.80': { title: 'Map overlays and sheet occlusion fixes', items: [
      'Map buttons changed to a single row; fixed text and device panel occlusion when sheets open',
      'Fixed Tencent user coordinates and map switching click issues',
      'Closing find / bind / icon sheets also collapses the device panel',
      'Me page removed avatar, name and ID; removed the useless arrow beside the device'
    ] },
    '2.79': { title: 'Fullscreen map and sound details', items: [
      'Device page changed to a fullscreen map with a bottom sheet for device info',
      'Map prioritizes the user phone GPS location',
      'Fixed Tencent controls / labels and added Baidu failure fallback',
      'Common replies highlight, tap-to-call, welcome / exit sounds now play in the calling flow'
    ] },
    '2.78': { title: 'Sound customization and device battery', items: [
      'Sound page kept only the top call card and three buttons; removed common items',
      'Added sound customization sheet: wake word, reply, voice tone, welcome / exit voice, bilingual recognition',
      'Added local AI recognition of item names when binding',
      'Device card shows the rechargeable locator battery; version updated to 2.78'
    ] },
    '2.77': { title: 'Sound page simplification and map optimization', items: [
      'Sound page simplified to a left-aligned plain layout',
      'Moved Edit binding into the device card action row',
      'Hidden Tencent / Baidu watermark text and cleaned up undefined text',
      'Delayed refresh after Baidu switch; version updated to 2.77'
    ] },
    '2.76': { title: 'Always-visible map and refreshed sound page', items: [
      'Device page shows the full map immediately without binding first',
      'Map uses the expanded height and the capability section was removed',
      'Sound page redesigned with a pulse header and step cards',
      'Me page removed elder mode, notification time and alert sound; version updated to 2.76'
    ] },
    '2.75': { title: 'Device map and sound customization', items: [
      'Bottom tabs evenly spaced with Sound in the center; Link renamed to Devices',
      'Device page shows the map on open; item binding entry moved below the device area',
      'Sound page added voice calling and saveable custom responses',
      'Version updated from 2.74 to 2.75'
    ] },
    '2.74': { title: 'Simplified navigation and sound page', items: [
      'Bottom navigation changed to Link / Sound / Me; removed Home, Category and plus',
      'Added Sound page; items respond by voice when called',
      'Me page removed the personal info section',
      'Version updated from 2.73 to 2.74'
    ] },
    '2.73': { title: 'Map option layout', items: [
      'Map options sheet changed from two columns to one row of three',
      'Order changed to Amap / Tencent / Baidu with Amap first by default',
      'Selected item keeps green background with white text; others use light gray with dark text'
    ] },
    '2.72': { title: 'Removed Google Maps option', items: [
      'Removed Google Maps from Map options; only Amap / Baidu / Tencent remain',
      'Item navigation no longer offers Google Maps to avoid unstable fallback maps',
      'Old Google Maps selection automatically falls back to Amap'
    ] },
    '2.71': { title: 'No-key map fallback', items: [
      'Choosing Google Maps used an open map layer without a key or billing account',
      'Google Maps navigation still opened Google Maps; markers, phone location, map / satellite switch and distance stayed the same',
      'Open map tiles depend on the network and may be slower in China'
    ] },
    '2.70': { title: 'Tencent map integration', items: [
      'Choosing Tencent Maps switched the small and full maps to Tencent official tiles',
      'Kept item photo markers, phone marker, map / satellite switch and navigation logic',
      'Tencent Maps uses the supplied JavaScript API key and falls back to Amap when not loaded'
    ] },
    '2.69': { title: 'Baidu map integration', items: [
      'Choosing Baidu Maps switched the small and full maps to Baidu official tiles',
      'Kept item photo markers, phone marker, map / satellite switch and navigation logic',
      'Baidu Maps uses a browser AK with Referer whitelist'
    ] },
    '2.68': { title: 'Map source selection', items: [
      'Map options now set the active map source, default Amap; selected item green, others light gray',
      'Map source is saved locally; item navigation uses the selected map',
      'Opening Baidu / Tencent / Google navigation needs no key; embedded maps need their own JS API keys'
    ] },
    '2.67': { title: 'Edit button size tweak', items: [
      'Item detail Edit button enlarged to match the Save button on the new item page'
    ] },
    '2.66': { title: 'Multilingual and detail editing improvements', items: [
      'Completed English translations; expiry alerts, device page and settings no longer mix Chinese and English',
      'Photo preview shows the full image without cropping; item photos can be opened fullscreen',
      'Location requests disable cache for better iPhone accuracy; device online badge changed to green with white text',
      'Item detail back arrow enlarged, Edit moved to the top right, bottom collapse button removed and item name enlarged',
      'Edit page separated from new page; top-right button changed to Update; restock tag can be shown when quantity increases'
    ] },
    '2.65': { title: 'Desktop location permission entry', items: [
      'Added Enable my location / Re-enable location buttons in the device map info area for desktop browsers',
      'Location failure text changed to Allow browser location or enable system location service',
      'After allowing location, the app shows the phone blue dot and calculates distance to the item; item location still comes from the device'
    ] },
    '2.64': { title: 'Distinguishing location and report time', items: [
      'Map info shows both Located at and Reported at to separate real GPS time from the latest heartbeat time',
      'Location API parses heart_time / sys_time so the latest time from the cloud can be seen in the app',
      'Both Workers return the report time field; redeployed Workers can show it on the cloud path too'
    ] },
    '2.63': { title: 'Desktop location fallback', items: [
      'When the cloud share code fails, the app falls back to the same direct location used on mobile instead of only showing Share code expired',
      'Desktop can read the item location; desktop location permission is only used for My location and distance'
    ] },
    '2.62': { title: 'Binding sheet text alignment', items: [
      'New item option and item name input are both left aligned',
      'Any entered item name stays left aligned for a consistent visual start'
    ] },
    '2.61': { title: 'Collapse key and button tweaks', items: [
      'Binding sheet Cancel / Done buttons increased to 52 px for a larger tap area',
      'Device collapse key beside Delete binding changed to the same SVG chevron as Home in dark gray',
      'Home collapse key changed to the same dark gray as the sort button instead of green'
    ] },
    '2.60': { title: 'Binding sheet box consistency', items: [
      'All inputs, selects, photo preview boxes, photo button and bottom buttons in the binding sheet set to 46 px height',
      'Photo box and device ID / password inputs are the same height for a tidier layout'
    ] },
    '2.59': { title: 'Binding sheet and category optimization', items: [
      'Binding device title moved down slightly; photo preview and right button borders aligned',
      'Category All no longer jumps to Home; it stays in category navigation with the title All',
      'Bottom nav keeps Category highlighted on the All list; tapping Home returns to the real home page'
    ] },
    '2.58': { title: 'Tag and sheet detail optimization', items: [
      'Expired tag now sits next to the green stock tag; expired items show at most category / stock / expired tags',
      'Category icon changed to teal to avoid clashing with the other seven status icons',
      'Opening the binding sheet hides the covered map / satellite switch and tightens title spacing',
      'Open Amap in one tap changed to Open map in one tap; expiry alert green tip split into two lines by semicolon'
    ] },
    '2.57': { title: 'Item card layout adjustment', items: [
      'Item cards have three base tags: category, stock and location',
      'Expired items show a separate red Expired tag on the right, aligned with the base tags',
      'Normal items no longer show expiring / opened extra tags for a more consistent card'
    ] },
    '2.56': { title: 'Tag count and built-in cloud URL', items: [
      'Item cards show at most three tags: category, stock and status first, location as a supplement',
      'Cloud device API URL is built in; binding only needs device ID and password / share code',
      'Removed the Cloud API URL input from the binding sheet and simplified the hint'
    ] },
    '2.55': { title: 'Tag and category navigation optimization', items: [
      'Removed the duplicate Remaining X tag; only the green Stock X tag remains',
      'Item cards add location and expiring / expired / opened status tags',
      'Category filter, stock overview, category management and category groups keep Category highlighted',
      'Stock overview supports tapping a category to view items and returns to stock overview',
      'Item category changed to a blue folder icon to distinguish it from stock and bottom navigation',
      'Device page removed battery text and bar; device buttons and capability section moved up'
    ] },
    '2.54': { title: 'Category icon unification', items: [
      'Category page and sidebar icons changed to unified line SVGs for consistent iOS / Android display',
      'All, Good, Expiring, Expired, Opened, Stock and Trash icons redesigned by meaning',
      'Icon colors match status semantics; item category uses a four-grid icon for a cleaner look'
    ] },
    '2.53': { title: 'Device page operation improvements', items: [
      'Get location changed to Item navigation; choose an item to open Amap navigation to its position',
      'Hidden Amap copyright text at the bottom left; device button compressed and centered',
      'Away alert changed to a switch; when on it keeps watching location and shows a red alert beyond 60 m',
      'Device battery uses the real battery from location data; fake signal removed; low battery alert replaced by item navigation',
      'Delete binding requires selecting checkboxes then confirming; supports select all and one-tap collapse'
    ] },
    '2.52': { title: 'Map marker style adjustment', items: [
      'Item marker text removed; now a white circle icon with a blue dot',
      'Added a user phone marker: white circle phone icon with a blue dot'
    ] },
    '2.51': { title: 'Refresh Amap script and enlarge fallback map', items: [
      'Added a version parameter to the Amap script URL to avoid stale failed caches',
      'Fallback map window height increased so the small map is no longer tiny'
    ] },
    '2.50': { title: 'Automatic map fallback', items: [
      'When the official Amap map fails due to whitelist or loading issues, automatically switch to the local fallback map instead of only showing Map load failed',
      'Confirmed the live domain is ananpaofu.github.io; the Amap whitelist should include it'
    ] },
    '2.49': { title: 'Official Amap integration', items: [
      'Embedded map changed to the official Amap JS API with the supplied key and security code',
      'Map clarity, colors and building rendering match the official Amap page; no unofficial raster tiles',
      'Kept item photo bubbles, live status, map / satellite switch and fullscreen back; no navigation popup or ads'
    ] },
    '2.48': { title: 'Building map and bubble layout restored', items: [
      'Road tiles switched back to an Amap style with buildings; zoom 17 verified; higher zoom scales existing tiles',
      'Further increased map color contrast',
      'Item bubbles widened with smaller icons and text and more space to avoid text overflow'
    ] },
    '2.47': { title: 'Fixed blank zoom and map colors', items: [
      'Limited maximum tile zoom to 17; higher zoom scales existing tiles instead of showing blank maps',
      'Road map switched back to a more colorful Amap tile style with higher saturation and contrast'
    ] },
    '2.46': { title: 'Simplified map sheet', items: [
      'Removed the white detailed label inside the map; kept only the item photo / icon bubble',
      'Appended live item status (Still / Moving) after the gray distance text below the map',
      'Map supports free zoom; small map starts one zoom level higher for a more specific position'
    ] },
    '2.45': { title: 'Tag layout and map clarity', items: [
      'Live tracking label changed to a fixed width with four rows inside the white box and tighter line spacing',
      'Map switched to a darker Amap tile style at 128 px for clearer text and roads',
      'Limited minimum zoom and locked label level so labels do not distort or disappear when zooming'
    ] },
    '2.44': { title: 'Fixed blank map and tracking label', items: [
      'Fixed the Amap tile URL so the map is no longer blank; replaced with verified accessible clear tiles',
      'Removed Item location; the label changed to four live rows: tracking distance / status (still time) / signal / location',
      'Label content refreshes with every location update'
    ] },
    '2.43': { title: 'Map clarity and fullscreen fix', items: [
      'Amap tiles changed to 2x images for clearer text, roads and patterns',
      'Live item label enlarged; kept Item location with distance, status and time',
      'Fixed the double-layer issue where the small map remained under the fullscreen map and added a back button'
    ] },
    '2.42': { title: 'Fixed map load failure', items: [
      'Leaflet map script and styles are deployed with the app instead of relying on an external CDN',
      'Fixed Map load failed, check network and retry on some mobile networks'
    ] },
    '2.41': { title: 'Clean live map', items: [
      'Embedded map changed to a pure map canvas with no third-party popups or ads such as invite friends, new-user perks or taxi',
      'Item photo bubble fixed at the real coordinate; distance, status and time update after refresh and follow drag / zoom',
      'Added Map / Satellite switch at the top right with native drag and zoom'
    ] },
    '2.40': { title: 'Navigation buttons only in fullscreen', items: [
      'Small and expanded maps hide the navigation choice buttons at the bottom of the page',
      'Navigation choice buttons below the map only appear in fullscreen map mode'
    ] },
    '2.39': { title: 'Live location label', items: [
      'Embedded map changed to a Baidu marker map; removed the View route / Go to Amap popup at the bottom',
      'Item photo bubble adds live distance, status and location time and updates after refresh',
      'Map info window changed to live distance / status / time instead of device ID and broken images'
    ] },
    '2.38': { title: 'Amap marker map', items: [
      'Embedded map changed to an Amap marker map; no longer shows device ID and broken images from the old page',
      'Removed the draggable map layer approach and restored native drag, zoom and zoom buttons with no blank panning',
      'Fullscreen map no longer enlarges the item bubble; the top bar shows the bound item as a small avatar'
    ] },
    '2.37': { title: 'Page spacing and map drag', items: [
      'Me / Avatar frame page content moved up with top spacing matching Devices',
      'Removed the description text below the map; Get my location changed to Get location; device card compressed',
      'Item photo bubble and map page placed in the same draggable layer so the bubble moves with the map'
    ] },
    '2.36': { title: 'Device page simplification and item identity', items: [
      'Device page merged into one live map card; removed the duplicate Item live location card; device info below the map',
      'Re-bind changed to Delete binding; deleting returns to the unbound page; binding photo supports direct use or free crop',
      'Map overlays item photo / animal icon; fullscreen top bar compressed to one line; category icons changed to expressive emoji',
      'Opening the device page requests system location permission and shows status; distance is calculated from each phone live'
    ] },
    '2.35': { title: 'Location map and map selection', items: [
      'Small device window restored to the live device map, matching the cloud locator page; no Amap route page',
      'Removed the bottom Expand button; kept only the top-right expand; added Map options with Amap / Baidu / Tencent / Google',
      'Distance is still calculated live from the phone and device positions'
    ] },
    '2.33': { title: 'Device verification and multiple direct maps', items: [
      'Device ID and password must be entered by the user and verified; failure does not show the map',
      'Amap includes China coordinate correction and works nationwide; distance is calculated live from phone and device',
      'Added direct open entries for Amap / Baidu / Tencent / Google; direct open needs no keys, embedded or API calls do'
    ] },
    '2.32': { title: 'Post-binding display and Amap route', items: [
      'Device ID and map are hidden before binding; live location appears after binding the item',
      'Map changed to an Amap route from My location to Item location with fullscreen view; distance uses the phone position',
      'Removed share link input; device ID and password default to the current fixed device; third-party names hidden'
    ] },
    '2.31': { title: 'Independent share link per device', items: [
      'Binding adds a Device location share link field; each device uses its own link instead of a shared sample',
      'Cloud returns the share link to connected phones and friend-side maps auto focus that device',
      'Clarified that device ID and password are your own binding credentials, not a merchant account; real location comes from the share link'
    ] },
    '2.30': { title: 'Cloud binding and share code', items: [
      'Added Cloudflare Worker + KV API: binding stores only a password hash and generates a share code',
      'After entering the cloud API URL, refresh uses the cloud API; it parses the built-in locator share page and caches the latest position',
      'Owner sees the share code after binding; friends see the item photo and distance after connecting'
    ] },
    '2.29': { title: 'Category fix and device binding demo', items: [
      'Category management scrolls normally; All / Good / Expired entries changed to status filters; All shows all non-deleted items',
      'Device page added a local binding flow: select or create an item, take or choose a photo, enter device ID and password; card and map circle show the item photo',
      'Unsupported Play sound changed to Find location; ringing needs hardware support and is no longer misleading'
    ] },
    '2.28': { title: 'Dynamic location parameters and multi-map navigation', items: [
      'Fixed refresh failure: locator mds rotates every time the share page opens; the app now reads the latest parameters instead of stale values',
      'Amap now navigates from My location to the device; added Baidu Maps and Tencent Maps open options',
      'Added Find location: gets the current phone position and calculates the real distance to the device, with cross-city support'
    ] },
    '2.27': { title: 'Live map and iPhone refresh fix', items: [
      'Device page embeds the locator share page directly, showing the same live map and item position as the device link',
      'Added a 5-second timeout and direct locator fallback on iPhone to avoid being stuck at Reading location',
      'Avatar photos from camera or album can be used directly or cropped'
    ] },
    '2.26': { title: 'Locator needs no setup', items: [
      'Worker URL and share link are built in; opening the device page automatically reads real coordinates with no user input',
      'Location card keeps only Refresh location / Open in Amap and loads automatically'
    ] },
    '2.25': { title: 'Locator shows coordinates', items: [
      'Device page can accept a Cloudflare Worker URL and read the real coordinates, time and battery from the locator share link',
      'Built-in 15-day share link; Open in Amap uses the real coordinates with no locator app needed'
    ] },
    '2.24': { title: 'Device locator share link', items: [
      'Device page added Live locator position (device location); paste the locator share link to open the live position map',
      'The link is stored only on this device; no merchant API or extra fee; regenerate the link after expiry'
    ] },
    '2.23': { title: 'Full-page scrolling and independent category page', items: [
      'All pages scroll when content overflows; Me avatar moved down to match the device title height',
      'Category letters use pinyin initials (cry -> K) sorted A-Z; tapping a category opens its own group page instead of Home',
      'Category management Add box moved to the top; theme green softened; Amap button spaced from map and device plus enlarged'
    ] },
    '2.22': { title: 'Grid alignment and update fix', items: [
      'Category page icons and text centered and evenly spaced; bottom kept only Quick view by status',
      'Home search placeholder shortened to Search; version sheet added Refresh check for updates and resource versioning to avoid cache'
    ] },
    '2.21': { title: 'Category header aligned with devices', items: [
      'Category page header moved to the fixed top and uses the same header as Devices: same position, spacing, font size and icon color, with the bell on the right'
    ] },
    '2.20': { title: 'Removed sidebar and header adjustments', items: [
      'Removed the left drawer and Home top-left hamburger; Home title changed to Xunji',
      'Notification bell moved to the category page top right; category icons left aligned; header style aligned with Devices'
    ] },
    '2.19': { title: 'Second page changed to categories', items: [
      'Second tab changed from Search to Category with a grid icon; page contains All / Good / Expiring / Expired / Opened / Stock / Trash / item category icons for direct access',
      'Category page has a small top title and icon; Home search text darkened; search still uses the Home search box'
    ] },
    '2.18': { title: 'Scrolling and card details', items: [
      'Home header scrolls with content and only the bottom five icons stay fixed; Me / Search top blank space collapsed and avatar moved up',
      'Photo crop entry renamed to Custom crop with free crop only; achievement cards gained level badges and textures'
    ] },
    '2.17': { title: 'Search, alerts and UI details', items: [
      'Home search box accepts input directly without a second page; expiry alerts moved to their own detail page with back or delete',
      'Voice search uses the phone microphone with better error text; added custom photo crop (use directly / custom crop)',
      'Amap button, Me square icons and selected state changed to theme green; achievement cards centered and Xunji title enlarged',
      'Calendar clear only removes the date circle and cancel returns to the form; notification time accepts any minute; categories sorted by pinyin initials',
      'Settings and filters return to parent; edit page has no bottom bar; elder mode icons smaller and font scales proportionally'
    ] },
    '2.16': { title: 'Bottom icons enlarged', items: [
      'All five bottom icons and labels enlarged; current page highlighted in theme color; dots below Home icons removed'
    ] },
    '2.15': { title: 'Collapse, iPhone fit and quick update', items: [
      'Collapse key now hides the item list as blank and tapping again expands; iPhone safe area and bottom nav adapted',
      'PWA auto activates a new version on detection; no need to clear site data and saved items are kept',
      'Sample items only show when there is no saved data and never overwrite existing items'
    ] },
    '2.14': { title: 'Device and Me pages scrollable', items: [
      'Device and Me pages scroll naturally; Home and Search stay non-scrolling'
    ] },
    '2.13': { title: 'Plus button position tweak', items: [
      'Bottom plus button moved down slightly and shrunk; its top aligns with adjacent nav icons'
    ] },
    '2.12': { title: 'Me page scroll fix', items: [
      'Fixed Appearance / Features not scrolling or clickable after expanding all groups'
    ] },
    '2.11': { title: 'Bottom plus aligned', items: [
      'Bottom green plus no longer moved up and is horizontally aligned with adjacent nav icons'
    ] },
    '2.10': { title: 'Stock tag position', items: [
      'Stock box moved to the right of item tags as a green pill on the same row'
    ] },
    '2.09': { title: 'Notification center and form tweaks', items: [
      'Added Notification center with expired / expiring / stock / system categories and groups',
      'Me page scrollable and group titles collapsible; new page font spacing tweaked',
      'Notification time changed to a theme-color custom picker; success toast changed to a green pill with longer display'
    ] },
    '2.08': { title: 'Ambient background and solid icons', items: [
      'Home / Search added a light green gradient and bubbles; no longer plain',
      'Sidebar categories switched back to solid icons; Opened changed to a different style',
      'Search / Device pages keep the bottom plus; filter page added a back button; elder mode enlarges more'
    ] },
    '2.07': { title: 'Icons, sample items and expiry alert', items: [
      'Sidebar category icons bolded with brighter colors; Home changed to a small house icon',
      'Search history shows only the first row by default with expand / collapse; sample items refresh automatically',
      'Items without photos generate a themed line drawing by name; Home added an expiry alert popup'
    ] },
    '2.06': { title: 'Fullscreen layout and achievement skins', items: [
      'Fullscreen non-scrolling layout; plus hidden on non-home pages; normal lists no longer show selection circles',
      'Achievement page shows levels in one row; card skins, avatar frames and animal frames can be unlocked',
      'Elder mode enlarges all text and icons independently; English interface fully translated'
    ] },
    '2.05': { title: 'Form fixes and interaction improvements', items: [
      'New item page compact layout with category, quantity and unit on one row; Save moved into the header',
      'Fixed Home not refreshing after save; voice search can really convert speech to text',
      'Sidebar icons unified, location selection highlighted and avatar can be uploaded from the camera'
    ] },
    '2.04': { title: 'Settings page and multilingual', items: [
      'Font size / weight / color adjustable with Simplified Chinese / Traditional Chinese / English support',
      'Me page entries editable; kept the hidden register page and tutorial',
      'Device supports custom animal icons; app renamed to Xunji'
    ] },
    '2.03': { title: 'Form and category page rework', items: [
      'Date picker changed to a calendar sheet with production date and shelf life on one row',
      'Added item category page, quantity units and location presets'
    ] },
    '2.02': { title: 'Device page and old Me page', items: [
      'Restored the device page and the Amap open button',
      'Plus goes directly to New item; multiple photos supported'
    ] },
    '2.01': { title: 'Xunji local edition', items: [
      'Removed friends / chat / cloud entirely; pure local records',
      'Minimal black-and-white interface with a category sidebar'
    ] }
  };

  // 侧边栏分类
  var MAIN_CATEGORIES = [
    { key: 'all', label: '全部', icon: 'all', color: '#a9782f' },
    { key: 'best', label: '状态良好', icon: 'best', color: '#2f9c60' },
    { key: 'soon', label: '临近过期', icon: 'soon', color: '#2479c4' },
    { key: 'expired', label: '已过期', icon: 'expired', color: '#e04b44' },
    { key: 'opened', label: '已开封', icon: 'opened', color: '#d98b2b' },
    { key: 'stock', label: '库存总览', icon: 'stock', color: '#7959c7' },
    { key: 'trash', label: '回收站', icon: 'trash', color: '#965656' }
  ];
  var CATEGORY_SVG = {
    all: '<path d="M4 8h16l-2 13H6z"/><path d="M8 8V6a4 4 0 0 1 8 0v2"/>',
    best: '<path d="M12 3 5 6v5c0 4.5 3 8 7 10 4-2 7-5.5 7-10V6z"/><path d="m9 12 2 2 4-4"/>',
    soon: '<circle cx="12" cy="13" r="7"/><path d="M12 9v4l3 2M5 3 2.5 5.5M19 3l2.5 2.5M12 3v2"/>',
    expired: '<circle cx="12" cy="12" r="9"/><path d="m9 9 6 6M15 9l-6 6"/>',
    opened: '<path d="M4 10 12 5l8 5v9l-8 5-8-5z"/><path d="m4 10 8 5 8-5M12 15v9M8 6.5l8 5"/>',
    stock: '<path d="M3 21V8l9-5 9 5v13"/><path d="M3 9h18M7 13h3M14 13h3M7 17h3M14 17h3"/>',
    trash: '<path d="M4 7h16M9 7V4h6v3M6 7l1 14h10l1-14"/><path d="M10 11v6M14 11v6"/>',
    categories: '<path d="M3 7.5A2.5 2.5 0 0 1 5.5 5H9l2 2h7.5A2.5 2.5 0 0 1 21 9.5v7a2.5 2.5 0 0 1-2.5 2.5h-13A2.5 2.5 0 0 1 3 16.5z"/><path d="M3 10h18"/><path d="M8.5 14h7M8.5 17h4"/>'
  };
  function categorySVGHTML(c, cls) {
    var key = c.key || c.icon || 'all';
    var svg = CATEGORY_SVG[key] || CATEGORY_SVG[c.icon] || CATEGORY_SVG.all;
    return '<span class="' + (cls || 'side-emoji') + ' category-svg" style="color:' + (c.color || 'var(--green)') + '">' +
      '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round">' + svg + '</svg></span>';
  }
  function categoryIconHTML(c) { return categorySVGHTML(c, 'side-emoji'); }
  var DEFAULT_CATEGORIES = [
    '食品', '药品', '化妆品', '衣物', '文档证件', '电子产品', '文具书籍',
    '钥匙锁具', '清洁用品', '运动用品', '母婴用品', '工具五金', '其他'
  ];
  var CATEGORY_LETTERS = {
    '食品': 'S', '药品': 'Y', '化妆品': 'H', '衣物': 'Y', '文档证件': 'W',
    '电子产品': 'D', '文具书籍': 'W', '钥匙锁具': 'Y', '清洁用品': 'Q',
    '运动用品': 'Y', '母婴用品': 'M', '工具五金': 'G', '其他': 'Q'
  };
  // 常用汉字拼音首字母：自定义分类按拼音排序（如「水果」→ S）
  var PINYIN_INITIALS = {
    '阿':'A','爱':'A','安':'A','八':'B','白':'B','保':'B','贝':'B','本':'B','冰':'B','饼':'B','笔':'B',
    '菜':'C','餐':'C','茶':'C','产':'C','宠':'C','出':'C','厨':'C','春':'C','词':'C','存':'C',
    '大':'D','蛋':'D','档':'D','电':'D','豆':'D','多':'D','低':'D',
    '儿':'E','耳':'E','二':'E','饭':'F','方':'F','房':'F','服':'F','父':'F','附':'F','翻':'F','粉':'F',
    '盖':'G','感':'G','高':'G','工':'G','公':'G','购':'G','固':'G','关':'G','光':'G','果':'G','膏':'G',
    '海':'H','孩':'H','盒':'H','护':'H','花':'H','化':'H','黄':'H','会':'H','货':'H',
    '机':'J','家':'J','价':'J','键':'J','件':'J','教':'J','金':'J','进':'J','酒':'J','具':'J','记':'J',
    '咖':'K','卡':'K','考':'K','课':'K','口':'K','裤':'K','快':'K','矿':'K','哭':'K',
    '拉':'L','蓝':'L','冷':'L','离':'L','里':'L','零':'L','领':'L','脸':'L','粮':'L','料':'L','林':'L','旅':'L','绿':'L',
    '妈':'M','猫':'M','毛':'M','美':'M','门':'M','面':'M','母':'M','木':'M','目':'M','米':'M','民':'M',
    '奶':'N','男':'N','内':'N','能':'N','农':'N','女':'N','牛':'N',
    '欧':'O','偶':'O','盘':'P','皮':'P','啤':'P','票':'P','品':'P','评':'P','苹':'P','朋':'P',
    '期':'Q','其':'Q','清':'Q','情':'Q','球':'Q','全':'Q','钱':'Q','签':'Q','铅':'Q','切':'Q','亲':'Q','勤':'Q',
    '日':'R','肉':'R','如':'R','软':'R','入':'R','润':'R',
    '三':'S','商':'S','烧':'S','身':'S','食':'S','水':'S','书':'S','睡':'S','随':'S','碎':'S','酸':'S','素':'S','速':'S','塑':'S','衫':'S','设':'S',
    '台':'T','糖':'T','陶':'T','体':'T','天':'T','调':'T','铁':'T','停':'T','通':'T','桶':'T','套':'T',
    '外':'W','玩':'W','晚':'W','网':'W','文':'W','物':'W','舞':'W','味':'W','卫':'W','未':'W','五':'W',
    '西':'X','洗':'X','夏':'X','箱':'X','鞋':'X','心':'X','新':'X','信':'X','星':'X','行':'X','学':'X','雪':'X','小':'X',
    '牙':'Y','烟':'Y','药':'Y','衣':'Y','饮':'Y','游':'Y','有':'Y','油':'Y','鱼':'Y','语':'Y','元':'Y','运':'Y',
    '杂':'Z','纸':'Z','指':'Z','中':'Z','周':'Z','主':'Z','住':'Z','专':'Z','自':'Z','总':'Z'
  };
  var PINYIN_ANCHORS = [
    ['A', '阿'], ['B', '波'], ['C', '擦'], ['D', '得'], ['E', '鹅'], ['F', '发'], ['G', '噶'], ['H', '哈'],
    ['J', '击'], ['K', '喀'], ['L', '垃'], ['M', '妈'], ['N', '拿'], ['O', '哦'], ['P', '啪'], ['Q', '期'],
    ['R', '然'], ['S', '撒'], ['T', '塌'], ['W', '挖'], ['X', '昔'], ['Y', '压'], ['Z', '匝']
  ];
  function pinyinInitialOf(ch) {
    if (/[a-z]/i.test(ch)) return ch.toUpperCase();
    if (PINYIN_INITIALS[ch]) return PINYIN_INITIALS[ch];
    if (ch && ch.localeCompare) {
      var best = '';
      for (var i = 0; i < PINYIN_ANCHORS.length; i++) {
        try { if (ch.localeCompare(PINYIN_ANCHORS[i][1], 'zh-CN') >= 0) best = PINYIN_ANCHORS[i][0]; } catch (e) {}
      }
      if (best) return best;
    }
    return ch.toUpperCase();
  }
  function categoryLetter(name) {
    var f = String(name || '').trim();
    if (!f) return '#';
    if (CATEGORY_LETTERS[f]) return CATEGORY_LETTERS[f];
    return pinyinInitialOf(f.charAt(0));
  }
  var CATEGORY_COLORS = ['#e07a5f', '#8ab17d', '#d9a441', '#7a9cc6', '#a98cc6', '#6fb1a8'];
  var UNITS = ['件', '卷', '包', '盒', '瓶', '块', '支', '罐', '袋', '个', '双', '片', '颗', '杯', '桶', '节', '粒', '自定义'];
  var LOCATION_PRESETS = ['冰箱', '厨房', '药箱', '抽屉', '柜子', '衣柜'];
  var ANIMAL_ICONS = ['🐱', '🐶', '🐰', '🐻', '🐼', '🦊', '🐨', '🐯', '🦁', '🐮', '🐷', '🐸', '🐵', '🐔', '🐧', '🦆', '🐝', '🦋'];
  var DEMO_POOL = [
    { name: '鸡蛋', folder: '食品', unit: '枚', art: 'egg', emoji: '🥚' },
    { name: '全脂牛奶', folder: '食品', unit: '盒', art: 'milk', emoji: '🥛' },
    { name: '维生素C片', folder: '药品', unit: '瓶', art: 'pill', emoji: '💊' },
    { name: '防晒霜', folder: '化妆品', unit: '支', art: 'bottle', emoji: '🧴' },
    { name: '纯牛奶 250ml', folder: '食品', unit: '瓶', art: 'milk', emoji: '🥛' },
    { name: '抹茶面膜', folder: '化妆品', unit: '件', art: 'jar', emoji: '🧴' },
    { name: '全麦面包', folder: '食品', unit: '袋', art: 'bag', emoji: '🍞' }
  ];
  function shiftDate(days) {
    var d = new Date(); d.setHours(12, 0, 0, 0); d.setDate(d.getDate() + days);
    return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate());
  }
  function buildDemoItems() {
    var pool = DEMO_POOL.slice();
    var first = pool.splice(Math.floor(Math.random() * pool.length), 1)[0];
    var second = pool[Math.floor(Math.random() * pool.length)];
    var soonOffsets = [-1, 1, 2, 3, 5];
    var soon = soonOffsets[Math.floor(Math.random() * soonOffsets.length)];
    var later = 18 + Math.floor(Math.random() * 20);
    function make(src, id, offset, daysAgo, qty) {
      return {
        id: id, name: src.name, emoji: src.emoji, art: src.art, folder: src.folder, unit: src.unit,
        expiry: shiftDate(offset), production: shiftDate(offset - 7), reminder: 2,
        quantity: qty, opened: false, note: '', createdAt: Date.now() - daysAgo * 86400000
      };
    }
    return [make(first, 'demo-1', soon, 1, 2 + Math.floor(Math.random() * 6)),
      make(second, 'demo-2', later, 2, 2 + Math.floor(Math.random() * 5))];
  }
  var DEFAULT_ITEMS = buildDemoItems();

  var DEFAULT_PREF = {
    layout: 'simple',        // simple / detail / gallery
    recordMode: 'single',    // single / merged
    priority: 'remain',      // remain / stock
    remainStyle: 'days',     // days / percent
    dateFormat: 'ymd',       // ymd / dmy
    statRule: 'quantity',    // quantity / kind
    includeChildren: true,
    showArchived: false,
    includeProduceDay: true,
    avatar: '我',
    nickname: '我的收纳',
    contact: '',
    signature: '',
    notifyTime: '09:00',
    frame: '经典卡面',
    avatarFrame: '经典头像框',
    animalFrame: '',
    fontSize: 'standard',
    fontWeight: 'standard',
    theme: 'mono',
    language: 'system',
    soundReply: '我在这里，{物品}，请来找我',
    lastCallItem: '',
    soundItemNames: [],
    soundItems: {},
    soundWakeWord: '寻迹',
    soundWakeWords: ['寻迹', '小寻', '喂寻迹', '懒羊羊', '花花', '乐乐', '寻迹寻迹', '你好寻迹'],
    soundReplies: ['我在这里，{物品}，请来找我', '来了，请稍等', '我马上到'],
    soundVoice: 'default',
    soundWelcome: '你好，寻迹已就绪',
    soundExit: '再见，已退出寻迹',
    soundLang: 'auto',
    meSettings: { elder: false, notification: true, sound: true, security: true }
  };

  var LANG_OPTIONS = [
    { value: 'system', label: '跟随系统' },
    { value: 'zh-CN', label: '简体中文' },
    { value: 'zh-TW', label: '繁體中文' },
    { value: 'en', label: 'English' }
  ];
  var THEME_OPTIONS = [
    { value: 'mono', label: '黑白' },
    { value: 'warm', label: '暖白' },
    { value: 'green', label: '浅绿' },
    { value: 'dark', label: '夜间' }
  ];
  var FONT_SIZE_OPTIONS = [
    { value: 'standard', label: '标准' },
    { value: 'large', label: '大字' },
    { value: 'xlarge', label: '超大' }
  ];
  var FONT_WEIGHT_OPTIONS = [
    { value: 'standard', label: '标准' },
    { value: 'medium', label: '半粗' },
    { value: 'bold', label: '加粗' }
  ];
  var ACHIEVEMENT_LEVELS = [
    { level: 1, name: '初出茅庐', need: 0, card: '经典卡面', frame: '经典头像框', animal: '', animalFrame: '' },
    { level: 2, name: '小有收获', need: 5, card: '绿叶卡面', frame: '绿叶头像框', animal: '🐱', animalFrame: '小猫头像框' },
    { level: 3, name: '收纳能手', need: 15, card: '暖黄卡面', frame: '暖黄头像框', animal: '🐰', animalFrame: '小兔头像框' },
    { level: 4, name: '整理达人', need: 30, card: '星蓝卡面', frame: '星蓝头像框', animal: '🐻', animalFrame: '小熊头像框' },
    { level: 5, name: '寻迹大师', need: 60, card: '金边卡面', frame: '金边头像框', animal: '🦊', animalFrame: '小狐头像框' }
  ];
  var CARD_SKINS = ACHIEVEMENT_LEVELS.map(function (l) { return l.card; });
  var AVATAR_FRAMES = ACHIEVEMENT_LEVELS.map(function (l) { return l.frame; });
  var ANIMAL_FRAMES = ACHIEVEMENT_LEVELS.filter(function (l) { return l.animalFrame; }).map(function (l) {
    return { name: l.animalFrame, animal: l.animal, need: l.need, level: l.level };
  });

  var I18N = {
    'zh-TW': {
      '全部': '全部', '状态良好': '状态良好', '临近过期': '臨近過期', '已过期': '已過期', '已开封': '已開封',
      '活动历史': '活動歷史', '库存总览': '庫存總覽', '回收站': '回收站', '我的': '我的', '首页': '首頁',
      '搜索': '搜尋', '联动': '聯動', '声音': '聲音', '设备联动': '設備聯動', '新增物品': '新增物品', '编辑物品': '編輯物品',
      '物品详情': '物品詳情', '显示偏好': '顯示偏好', '分类管理': '分類管理', '寻迹': '尋跡',
      '物品名称': '物品名稱', '请输入名称': '請輸入名稱', '图片': '圖片', '拍照/选图': '拍照/選圖',
      '分类': '分類', '数量': '數量', '单位': '單位', '生产日期': '生產日期', '保质期至': '保質期至',
      '请选择日期': '請選擇日期', '过期提醒': '過期提醒', '到期当天': '到期當天', '天前': '天前',
      '自定义分类': '自訂分類', '自定义': '自訂', '自定义单位': '自訂單位', '存放位置': '存放位置', '位置': '位置', '临期': '臨期',
      '例如：冰箱第二层': '例如：冰箱第二層', '冰箱': '冰箱', '厨房': '廚房', '药箱': '藥箱',
      '抽屉': '抽屜', '柜子': '櫃子', '衣柜': '衣櫃', '备注': '備註', '补充说明（选填）': '補充說明（選填）',
      '再加一次': '再加一次', '保存并继续': '儲存並繼續', '保存': '儲存', '添加': '新增',
      '取消开封': '取消開封', '标记开封': '標記開封', '移入回收站': '移入回收站', '彻底删除': '徹底刪除',
      '恢复': '恢復', '编辑': '編輯', '返回': '返回', '全选': '全選', '完成': '完成',
      '退出多选': '退出多選', '删除': '刪除', '已选择': '已選擇', '项': '項', '名称 A-Z': '名稱 A-Z',
      '剩余库存': '剩餘庫存', '最近生产': '最近生產', '最近过期': '最近過期', '最近临期': '最近臨期',
      '最近添加': '最近新增', '最近更新': '最近更新', '排序规则': '排序規則', '快速搜索': '快速搜尋',
      '暂无搜索历史': '暫無搜尋歷史', '输入任何内容或扫一扫开始搜索': '輸入任何內容或掃一掃開始搜尋',
      '按住语音搜索': '按住語音搜尋', '取消': '取消', '没有找到相关物品': '沒有找到相關物品',
      '这里还没有物品': '這裡還沒有物品', '还没有记录': '還沒有記錄', '轻点 + 添加第一条记录吧': '輕點 + 新增第一筆記錄吧',
      '个人信息': '個人資訊', '界面设置': '介面設定', '功能设置': '功能設定', '昵称': '暱稱',
      '我的收纳': '我的收納', '联系方式': '聯絡方式', '未填写': '未填寫', '个性签名': '個性簽名',
      '成就等级': '成就等級', '装扮管理': '裝扮管理', '字体大小': '字體大小', '标准': '標準',
      '字体粗细': '字體粗細', '标准（半粗）': '標準（半粗）', '界面颜色': '介面顏色', '黑白': '黑白',
      '语言': '語言', '跟随系统': '跟隨系統', '简体中文': '簡體中文', '繁体中文': '繁體中文',
      '英文': '英文', '老年模式': '老年模式', '超大字体 · 高对比 · 简化功能': '超大字體 · 高對比 · 簡化功能',
      '消息通知': '訊息通知', '接收提醒与聊天消息': '接收提醒與聊天訊息', '通知时间': '通知時間',
      '提示音': '提示音', '查找标签时播放声音': '查找標籤時播放聲音', '账号安全': '帳號安全',
      '呼唤物品': '呼喚物品', '输入物品名称，例如：防晒霜': '輸入物品名稱，例如：防曬霜', '呼唤': '呼喚',
      '当人呼唤物品时，标签会发声回应，帮助你快速找到它。': '當人呼喚物品時，標籤會發出聲音回應，幫助你快速找到它。',
      '常用物品': '常用物品', '未绑定物品时，可直接输入名称试听。': '未綁定物品時，可直接輸入名稱試聽。',
      '语音呼唤': '語音呼喚', '回应声音': '回應聲音', '保存回应声音': '儲存回應聲音', '试听': '試聽',
      '输入名称，或直接说出物品': '輸入名稱，或直接說出物品',
      '自定义': '自訂', '点击呼唤': '點擊呼喚', '说出唤醒词和物品名称即可呼唤': '說出喚醒詞和物品名稱即可呼喚', '声音自定义': '聲音自訂',
      '设置': '設定', '新建': '新建', '例如：水杯、防晒霜': '例如：水杯、防曬霜', '说出唤醒词和物品名称即可呼唤，也可问手机在哪里': '說出喚醒詞和物品名稱即可呼喚，也可問手機在哪裡',
      '唤醒词': '喚醒詞', '回复内容': '回覆內容', '音色': '音色', '欢迎语音': '歡迎語音', '退出语音': '退出語音',
      '识别语言': '辨識語言', '常用唤醒词': '常用喚醒詞', '常用回复': '常用回覆',
      '默认': '預設', '女声': '女聲', '男声': '男聲', '中英自动': '中英自動', '中文': '中文', '英文': '英文',
      '例如：我在这里，{物品}，请来找我': '例如：我在這裡，{物品}，請來找我', '用 {物品} 代表呼唤的物品名称': '用 {物品} 代表呼喚的物品名稱',
      '物品绑定': '物品綁定', '绑定后显示物品实时位置和距离': '綁定後顯示物品即時位置和距離', '绑定设备后显示实时位置': '綁定設備後顯示即時位置',
      '登录验证与密码保护': '登入驗證與密碼保護', '修改密码': '修改密碼', '更新登录密码': '更新登入密碼',
      '使用指南': '使用指南', '按当前版本整理': '依目前版本整理', '操作步骤与颜色说明': '操作步驟與顏色說明', '版本与更新': '版本與更新',
      '查看历史更新内容': '查看歷史更新內容', '注册于': '註冊於', '已收纳': '已收納', '件物品': '件物品',
      '退出登录': '登出', '新手教程': '新手教學', '隐藏注册页': '隱註冊頁', '原密码': '原密碼',
      '新密码': '新密碼', '确认密码': '確認密碼', '下一步': '下一步', '开始使用': '開始使用',
      '我的实时位置': '我的即時位置', '下拉展开地图 ›': '下拉展開地圖 ›', '收起地图 ›': '收起地圖 ›',
      '你在这里': '你在這裡', '用高德地图打开': '用高德地圖開啟', '地图方案': '地圖方案',
      '设备': '設備', '添加设备': '新增設備', '在线': '線上', '离线': '離線', '电量': '電量', '信号强度': '訊號強度',
      '物品': '物品', '尚未绑定设备': '尚未綁定設備', '纬度': '緯度', '经度': '經度',
      '定位时间：': '定位時間：', '上报时间：': '上報時間：', '我到物品距离：约 ': '我到物品距離：約 ',
      '移动中': '移動中', '静止': '靜止', '新建物品': '新建物品', '未命名': '未命名',
      '播放声音': '播放聲音', '自定义标签': '自訂標籤', '绑定物品': '綁定物品', '离位提醒': '離位提醒',
      '开': '開', '联动能力': '聯動能力', '设备 + App': '設備 + App', '一键查找': '一鍵查找',
      '自动记录收纳': '自動記錄收納', '低电量提醒': '低電量提醒', '设备联动说明': '設備聯動說明',
      '查看真实中国地图接入方案': '查看真實中國地圖接入方案', '请选择': '請選擇', '提示': '提示',
      '清除': '清除', '设置': '設定', '今天': '今天', '周一': '週一', '周二': '週二', '周三': '週三',
      '周四': '週四', '周五': '週五', '周六': '週六', '周日': '週日', '一': '一', '二': '二', '三': '三',
      '四': '四', '五': '五', '六': '六', '日': '日', '年': '年', '月': '月', '剩余': '剩餘',
      '件': '件', '瓶': '瓶', '盒': '盒', '包': '包', '袋': '袋', '个': '個', '已保存': '已儲存',
      '请输入物品名称': '請輸入物品名稱', '已添加': '已新增', '已删除': '已刪除', '更新说明': '更新說明',
      '搜索物品记录、分类、位置等': '搜尋物品記錄、分類、位置等', '过期日期': '過期日期',
      '食品': '食品', '药品': '藥品', '化妆品': '化妝品', '衣物': '衣物', '文档证件': '文件證件',
      '电子产品': '電子產品', '文具书籍': '文具書籍', '钥匙锁具': '鑰匙鎖具', '清洁用品': '清潔用品',
      '运动用品': '運動用品', '母婴用品': '母嬰用品', '工具五金': '工具五金', '其他': '其他',
      '注册': '註冊', '未分类': '未分類', '暂无库存': '暫無庫存', '暂无活动记录': '暫無活動記錄',
      '物品分类': '物品分類', '基础': '基礎', '通知': '通知', '清空': '清空',
      '初出茅庐': '初出茅廬', '小有收获': '小有收穫', '收纳能手': '收納能手', '整理达人': '整理達人', '寻迹大师': '尋跡大師',
      '经典卡面': '經典卡面', '绿叶卡面': '綠葉卡面', '暖黄卡面': '暖黃卡面', '星蓝卡面': '星藍卡面', '金边卡面': '金邊卡面',
      '经典头像框': '經典頭像框', '绿叶头像框': '綠葉頭像框', '暖黄头像框': '暖黃頭像框', '星蓝头像框': '星藍頭像框', '金边头像框': '金邊頭像框',
      '小猫头像框': '小貓頭像框', '小兔头像框': '小兔頭像框', '小熊头像框': '小熊頭像框', '小狐头像框': '小狐頭像框',
      '卡面': '卡面', '头像框': '頭像框', '动物头像框': '動物頭像框', '等级': '等級', '解锁': '解鎖',
      '状态': '狀態', '位置': '位置',
      '已解锁': '已解鎖', '一键收起': '一鍵收起', '展开': '展開', '库存': '庫存', '库存状态': '庫存狀態',
      '未开封': '未開封', '未设置日期': '未設定日期', '今天到期': '今天到期', ' 天': ' 天',
      '过期日期': '過期日期', '物品不存在或已删除': '物品不存在或已刪除',
      '到期与临期提醒': '到期與臨期提醒', '距离下一级还需': '距離下一級還需',
      '已达最高等级': '已達最高等級', '* 为必填项，未标注的为选填项': '* 為必填項，其餘為選填項',
      '输入分类名称': '輸入分類名稱', '输入单位': '輸入單位', '天数': '天數',
      '列表布局': '列表佈局', '记录方式': '記錄方式', '单条记录': '單筆記錄', '合并记录': '合併記錄',
      '首页优先排序': '首頁優先排序', '按剩余天数': '按剩餘天數', '按库存数量': '按庫存數量',
      '剩余时间显示': '剩餘時間顯示', '显示天数': '顯示天數', '显示百分比': '顯示百分比',
      '日期格式': '日期格式', '按年-月-日': '年-月-日', '按日/月/年': '日/月/年',
      '统计规则': '統計規則', '按数量统计': '按數量統計', '按种类统计': '按種類統計',
      '包含子文件夹': '包含子資料夾', '文件夹统计时计入子文件夹': '統計時計入子資料夾',
      '显示已归档': '顯示已封存', '归档物品也出现在列表中': '已封存物品也顯示在列表中',
      '包含生产日': '包含生產日', '计算剩余天数时计入生产当天': '計算剩餘天數時計入生產當天',
      '当前预览 · ': '目前預覽 · ', '简洁列表': '簡潔列表', '详细列表': '詳細列表', '画廊卡片': '畫廊卡片',
      '简洁': '簡潔', '详细': '詳細', '画廊': '畫廊', '纯牛奶': '純牛奶', '抹茶面膜': '抹茶面膜',
      '冷藏': '冷藏', '偏好设置保存在本机，仅影响界面显示': '偏好設定儲存在本機，僅影響介面顯示',
      '6栋学生宿舍 · 2层 · 101': '6棟學生宿舍 · 2層 · 101', '收纳箱 A 标签': '收納箱 A 標籤',
      '尚未绑定物品 · 储物间 · 未连接': '尚未綁定物品 · 收納間 · 未連線', '电量 82%': '電量 82%',
      '按字母排序': '按字母排序', '输入自定义分类名': '輸入自訂分類名', '请输入文件夹名称': '請輸入分類名稱',
      '文件夹已添加': '分類已新增', '文件夹已存在': '分類已存在', '已删除，物品已移入其他': '已刪除，物品已移入其他',
      '正在聆听…': '正在聆聽…', '当前浏览器不支持语音搜索': '目前瀏覽器不支援語音搜尋',
      '语音识别失败，请重试': '語音辨識失敗，請重試', '无法启动语音识别': '無法啟動語音辨識',
      '通知提醒在本机版为演示': '通知提醒在本機版為展示', '添加设备在本机版为演示': '新增設備在本機版為展示',
      '该功能': '此功能', '在本机版为演示': '在本機版為展示', '本机版无需登录': '本機版無需登入',
      '密码已更新': '密碼已更新', '两次新密码不一致': '兩次新密碼不一致', '请填写新密码': '請填寫新密碼',
      '注册信息已保存': '註冊資訊已儲存', '卡面已更新': '卡面已更新', '头像框已更新': '頭像框已更新',
      '动物头像框已更新': '動物頭像框已更新',
      '使用指南 · 一步一步学会寻迹': '使用指南 · 一步一步學會尋跡',
      '第 1 级 · 初出茅庐': '第 1 級 · 初出茅廬', '第 2 级 · 小有收获': '第 2 級 · 小有收穫',
      '第 3 级 · 收纳能手': '第 3 級 · 收納能手', '第 4 级 · 整理达人': '第 4 級 · 整理達人',
      '第 5 级 · 寻迹大师': '第 5 級 · 尋跡大師',
      '第 ': '第 ', ' 步 / 共 ': ' 步 / 共 ', ' 步': ' 步', '上一步': '上一步', '下一步': '下一步', '开始使用': '開始使用',
      '每页操作演示': '每頁操作示範', '首页 · 找到全部物品': '首頁 · 找到全部物品',
      '在首页搜索框输入关键词，右侧排序按钮可切换排序，一键收起可压缩卡片高度。': '在首頁搜尋框輸入關鍵詞，右側排序按鈕可切換排序，一鍵收起可壓縮卡片高度。',
      '搜索 · 语音输入': '搜尋 · 語音輸入', '点击搜索框后点按麦克风，说出物品名称即可自动填入搜索框。': '點選搜尋框後點按麥克風，說出物品名稱即可自動填入搜尋框。',
      '新增 · 建立物品档案': '新增 · 建立物品檔案', '点底部绿色加号，填写名称、分类、数量、日期，拍照可选，右上角保存。': '點底部綠色加號，填寫名稱、分類、數量、日期，拍照可選，右上角儲存。',
      '联动 · 地图与设备': '聯動 · 地圖與設備', '查看实时位置，展开地图，或用高德地图打开；设备图标可换成喜欢的小动物。': '查看即時位置，展開地圖，或用高德地圖開啟；設備圖示可換成喜歡的小動物。',
      '我的 · 个性化设置': '我的 · 個人化設定', '修改昵称头像、字体颜色语言，单独开启老年模式，设置提醒时间与通知时间。': '修改暱稱頭像、字體顏色語言，單獨開啟老年模式，設定提醒時間與通知時間。',
      '侧栏 · 分类与状态': '側欄 · 分類與狀態', '左滑或点菜单打开侧栏，可按状态良好、临期、过期、已开封、库存和回收站筛选。': '左滑或點選選單開啟側欄，可依状态良好、臨期、過期、已開封、庫存和回收站篩選。',
      '成就 · 等级与装扮': '成就 · 等級與裝扮', '等级横向一排展示，解锁卡面、头像框和动物头像框后点按即可更换。': '等級橫向一排展示，解鎖卡面、頭像框和動物頭像框後點按即可更換。',
      '登录': '登入', '账号': '帳號', '请输入账号': '請輸入帳號', '手机号或邮箱': '手機號碼或電子郵件', '请输入手机号或邮箱': '請輸入手機號碼或電子郵件', '请输入密码': '請輸入密碼', '请再次输入密码': '請再次輸入密碼',
      '注册并进入': '註冊並進入', '登录并继续': '登入並繼續', '本机演示账号，数据仅保存在此设备': '本機示範帳號，資料僅儲存在此裝置',
      '物品定位与声音呼唤助手': '物品定位與聲音呼喚助手', '跳过': '跳過', '两次密码不一致': '兩次密碼不一致', '注册成功': '註冊成功', '登录成功': '登入成功',
      '欢迎使用寻迹': '歡迎使用尋跡', '底部只有设备 / 声音 / 设置三个入口。先停在设备页，学会看定位。': '底部只有設備 / 聲音 / 設定三個入口。先停在設備頁，學會看定位。',
      '地图与双定位': '地圖與雙定位', '进入设备页就显示地图。手机气泡是您的 GPS 位置，小猫气泡是设备位置；距离不为 0 米时按各自坐标显示，距离 0 米时只显示一个圆点。': '進入設備頁就顯示地圖。手機氣泡是您的 GPS 位置，小貓氣泡是設備位置；距離不為 0 公尺時按各自座標顯示，距離 0 公尺時只顯示一個圓點。',
      '地图与卫星': '地圖與衛星', '右上角切换地图 / 卫星底图；点“选择地图”可切换高德或腾讯地图。': '右上角切換地圖 / 衛星底圖；點「選擇地圖」可切換高德或騰訊地圖。',
      '刷新与导航': '重新整理與導航', '刷新位置会更新手机 GPS；物品导航会按当前地图打开到设备位置。': '重新整理位置會更新手機 GPS；物品導航會按目前地圖開啟到設備位置。',
      '设备面板': '設備面板', '从底部设备上拉，可绑定或修改绑定，查看电量、在线状态和定位时间。': '從底部設備上拉，可綁定或修改綁定，查看電量、上線狀態和定位時間。',
      '声音 · 呼唤物品': '聲音 · 呼喚物品', '输入物品名并保存，再用点击呼唤或语音呼唤让它发声；也可以直接问“手机在哪里”。': '輸入物品名稱並儲存，再用點擊呼喚或語音呼喚讓它發聲；也可以直接問「手機在哪裡」。',
      '逐物品自定义': '逐物品自訂', '已保存物品每行都有自定义，可单独设置唤醒词、回复、音色、欢迎语音、退出语音和识别语言。': '已儲存物品每行都有自訂，可單獨設定喚醒詞、回覆、音色、歡迎語音、退出語音和辨識語言。',
      '设置与指南': '設定與指南', '设置里可调整字体、颜色、语言与通知中心，随时重新打开本使用指南。': '設定裡可調整字體、顏色、語言與通知中心，隨時重新開啟本使用指南。',
      '准备就绪。以后从设备页看定位、从声音页呼唤物品、从设置页改偏好。': '準備就緒。以後從設備頁看定位、從聲音頁呼喚物品、從設定頁改偏好。',
      '准备就绪，开始记录吧': '準備就緒，開始記錄吧',
      'App 呼叫标签，标签发声发光，按信号强弱找到物品。': 'App 呼叫標籤，標籤發聲發光，依訊號強弱找到物品。',
      '物品离开设定区域时自动提醒，防止遗忘或丢失。': '物品離開設定區域時自動提醒，防止遺忘或遺失。',
      '标签回到收纳区域时，自动更新收纳时间。': '標籤回到收納區域時，自動更新收納時間。',
      '标签电量不足时提示更换，避免关键时刻失联。': '標籤電量不足時提醒更換，避免關鍵時刻失聯。',
      '到期预警': '到期預警', '件物品已过期，请尽快处理': '件物品已過期，請盡快處理',
      '另有': '另有', '件临近过期': '件臨近過期', '查看': '查看', '已读': '已讀',
      '展开': '展開', '收起': '收起',
      '鸡蛋': '雞蛋', '全脂牛奶': '全脂牛奶', '纯牛奶 250ml': '純牛奶 250ml',
      '维生素C片': '維生素C片', '防晒霜': '防曬霜', '全麦面包': '全麥麵包',
      '通知中心': '通知中心', '查看过期与系统消息': '查看過期與系統訊息',
      '距离过期还有': '距離過期還有', '库存不足，仅剩': '庫存不足，僅剩', '昨天': '昨天',
      '暂无通知': '暫無通知', '系统': '系統', '过期': '過期', '时': '時', '分': '分', '上午': '上午', '下午': '下午',
      '到期提醒': '到期提醒', '删除提醒': '刪除提醒', '返回首页': '返回首頁',
      '只删除提醒，不会删除物品；不点删除直接返回，提醒仍会保留在首页。': '只刪除提醒，不會刪除物品；不點刪除直接返回，提醒仍會保留在首頁。',
      '适中放大 · 高对比 · 简化功能': '適中放大 · 高對比 · 簡化功能',
      '物品实时地图': '物品即時地圖', '已获取我的位置': '已取得我的位置', '尚未获取我的位置': '尚未取得我的位置',
      '正在请求定位权限…': '正在要求定位權限…', '定位权限未允许，请在浏览器地址栏允许定位': '定位權限未允許，請在瀏覽器網址列允許定位',
      '定位失败，请允许浏览器定位或开启系统定位服务': '定位失敗，請允許瀏覽器定位或開啟系統定位服務',
      '开启我的定位': '開啟我的定位', '重新开启定位': '重新開啟定位',
      '刷新位置': '重新整理位置', '物品导航': '物品導航', '全屏地图': '全螢幕地圖', '选择地图': '選擇地圖',
      '查找位置': '尋找位置', '选择图案': '選擇圖案', '修改绑定': '修改綁定', '离开提醒': '離開提醒', '删除绑定': '刪除綁定', '已绑定': '已綁定',
      '选择或新建要绑定的物品': '選擇或新建要綁定的物品', '物品名称（新建时填写）': '物品名稱（新建時填寫）',
      '拍照 / 从相册选择（可裁剪）': '拍照 / 從相簿選擇（可裁剪）',
      '选好照片后可选择“直接使用”或“自定义裁剪”，裁剪后会显示在物品定位旁边。': '選好照片後可選擇「直接使用」或「自訂裁剪」，裁剪後會顯示在物品定位旁邊。',
      'AI 识别物品名称': 'AI 辨識物品名稱', '设备编号和密码': '設備編號和密碼', '设备编号': '設備編號', '设备密码': '設備密碼',
      '云端服务地址已内置，只需填写设备号和密码。验证正确后会显示定位地图，并自动生成分享码。': '雲端服務位址已內建，只需填寫設備號和密碼。驗證正確後會顯示定位地圖，並自動生成分享碼。',
      '完成绑定': '完成綁定', '定位移动提醒': '定位移動提醒', '物品定位更新移动了的话，会收到提醒。': '物品定位更新移動時，會收到提醒。',
      '大字': '大字', '半粗': '半粗', '暖白': '暖白', '浅绿': '淺綠', '夜间': '夜間',
      '打开地图，按你当前位置到物品位置规划路线。': '開啟地圖，依你目前位置到物品位置規劃路線。',
      '一键打开地图，直接导航到物品当前位置。': '一鍵開啟地圖，直接導航到物品目前位置。',
      '更新': '更新', '显示补货数量标签': '顯示補貨數量標籤', '补货': '補貨', '查看照片': '查看照片',
      '高德地图': '高德地圖', '百度地图': '百度地圖', '腾讯地图': '騰訊地圖',
      '打开': '開啟', '导航到物品当前位置': '導航到物品目前位置', '已切换地图': '已切換地圖'
    },
    'en': {
      '全部': 'All', '状态良好': 'Good', '临近过期': 'Expiring', '已过期': 'Expired', '已开封': 'Opened',
      '活动历史': 'History', '库存总览': 'Stock', '回收站': 'Trash', '我的': 'Me', '首页': 'Home',
      '搜索': 'Search', '联动': 'Link', '声音': 'Sound', '设备联动': 'Device Link', '新增物品': 'New Item', '编辑物品': 'Edit Item',
      '物品详情': 'Item Details', '显示偏好': 'Preferences', '分类管理': 'Categories', '寻迹': 'Xunji',
      '物品名称': 'Item Name', '请输入名称': 'Enter name', '图片': 'Photos', '拍照/选图': 'Take or choose',
      '分类': 'Category', '数量': 'Quantity', '单位': 'Unit', '生产日期': 'Produced', '保质期至': 'Expiry',
      '请选择日期': 'Select date', '过期提醒': 'Reminder', '到期当天': 'On due date', '天前': 'days before',
      '自定义分类': 'Custom category', '自定义': 'Custom', '自定义单位': 'Custom unit', '存放位置': 'Location', '位置': 'Location', '临期': 'Expiring',
      '例如：冰箱第二层': 'e.g. Fridge shelf 2', '冰箱': 'Fridge', '厨房': 'Kitchen', '药箱': 'Medicine box',
      '抽屉': 'Drawer', '柜子': 'Cabinet', '衣柜': 'Wardrobe', '备注': 'Notes', '补充说明（选填）': 'Optional notes',
      '再加一次': 'Add another', '保存并继续': 'Save and continue', '保存': 'Save', '添加': 'Add',
      '取消开封': 'Mark unopened', '标记开封': 'Mark opened', '移入回收站': 'Move to trash', '彻底删除': 'Delete forever',
      '恢复': 'Restore', '编辑': 'Edit', '返回': 'Back', '全选': 'Select all', '完成': 'Done',
      '退出多选': 'Exit selection', '删除': 'Delete', '已选择': 'Selected', '项': 'items', '名称 A-Z': 'Name A-Z',
      '剩余库存': 'Stock', '最近生产': 'Recently produced', '最近过期': 'Recently expired', '最近临期': 'Soonest',
      '最近添加': 'Recently added', '最近更新': 'Recently updated', '排序规则': 'Sort by', '快速搜索': 'Quick search',
      '暂无搜索历史': 'No search history', '输入任何内容或扫一扫开始搜索': 'Type anything or scan to search',
      '按住语音搜索': 'Hold to voice search', '取消': 'Cancel', '没有找到相关物品': 'No items found',
      '这里还没有物品': 'No items here', '还没有记录': 'No records', '轻点 + 添加第一条记录吧': 'Tap + to add your first record',
      '个人信息': 'Profile', '界面设置': 'Appearance', '功能设置': 'Features', '昵称': 'Nickname',
      '我的收纳': 'My Storage', '联系方式': 'Contact', '未填写': 'Not set', '个性签名': 'Signature',
      '成就等级': 'Level', '装扮管理': 'Skins', '字体大小': 'Font size', '标准': 'Standard', '超大': 'Extra large',
      '字体粗细': 'Font weight', '标准（半粗）': 'Regular / Medium', '界面颜色': 'Theme', '黑白': 'Mono',
      '语言': 'Language', '跟随系统': 'System', '简体中文': 'Simplified Chinese', '繁体中文': 'Traditional Chinese',
      '英文': 'English', '老年模式': 'Elder mode', '超大字体 · 高对比 · 简化功能': 'Larger text, higher contrast, simpler UI',
      '消息通知': 'Notifications', '接收提醒与聊天消息': 'Receive reminders', '通知时间': 'Notify time',
      '提示音': 'Sound', '查找标签时播放声音': 'Play sound when finding tag', '账号安全': 'Account security',
      '呼唤物品': 'Call item', '输入物品名称，例如：防晒霜': 'Enter item name, e.g. Sunscreen', '呼唤': 'Call',
      '当人呼唤物品时，标签会发声回应，帮助你快速找到它。': 'When you call an item, its tag sounds back to help you find it quickly.',
      '常用物品': 'Frequent items', '未绑定物品时，可直接输入名称试听。': 'Without a bound item, enter a name to preview the sound.',
      '语音呼唤': 'Voice call', '回应声音': 'Reply sound', '保存回应声音': 'Save reply sound', '试听': 'Preview',
      '输入名称，或直接说出物品': 'Type a name, or just say it aloud',
      '自定义': 'Custom', '点击呼唤': 'Tap to call', '说出唤醒词和物品名称即可呼唤': 'Say the wake word and item name to call', '声音自定义': 'Sound settings',
      '设置': 'Settings', '新建': 'New', '例如：水杯、防晒霜': 'e.g. Cup, sunscreen', '说出唤醒词和物品名称即可呼唤，也可问手机在哪里': 'Say the wake word and item name, or ask where your phone is',
      '唤醒词': 'Wake word', '回复内容': 'Reply', '音色': 'Voice tone', '欢迎语音': 'Welcome voice', '退出语音': 'Exit voice',
      '识别语言': 'Recognition language', '常用唤醒词': 'Common wake words', '常用回复': 'Common replies',
      '默认': 'Default', '女声': 'Female', '男声': 'Male', '中英自动': 'Auto CN/EN', '中文': 'Chinese', '英文': 'English',
      '例如：我在这里，{物品}，请来找我': 'e.g. I am here, {item}, come find me', '用 {物品} 代表呼唤的物品名称': 'Use {item} for the called item name',
      '物品绑定': 'Bind item', '绑定后显示物品实时位置和距离': 'Bind a device to show live location and distance', '绑定设备后显示实时位置': 'Live location appears after binding',
      '登录验证与密码保护': 'Sign-in and password protection', '修改密码': 'Change password', '更新登录密码': 'Update password',
      '使用指南': 'Guide', '按当前版本整理': 'Updated for current version', '操作步骤与颜色说明': 'Steps and colors', '版本与更新': 'Version and updates',
      '查看历史更新内容': 'View changelog', '注册于': 'Joined', '已收纳': 'Stored', '件物品': 'items',
      '退出登录': 'Sign out', '新手教程': 'Tutorial', '隐藏注册页': 'Hidden signup', '原密码': 'Old password',
      '新密码': 'New password', '确认密码': 'Confirm password', '下一步': 'Next', '开始使用': 'Get started',
      '我的实时位置': 'My location', '下拉展开地图 ›': 'Expand map ›', '收起地图 ›': 'Collapse map ›',
      '你在这里': 'You are here', '用高德地图打开': 'Open in Amap', '地图方案': 'Map options',
      '设备': 'Devices', '添加设备': 'Add device', '在线': 'Online', '离线': 'Offline', '电量': 'Battery', '信号强度': 'Signal',
      '物品': 'Item', '尚未绑定设备': 'No device bound', '纬度': 'Latitude', '经度': 'Longitude',
      '定位时间：': 'Located at: ', '上报时间：': 'Reported at: ', '我到物品距离：约 ': 'Distance to item: about ',
      '移动中': 'Moving', '静止': 'Still', '新建物品': 'New item', '未命名': 'Unnamed',
      '播放声音': 'Play sound', '自定义标签': 'Custom tag', '绑定物品': 'Bind item', '离位提醒': 'Away alert',
      '开': 'On', '联动能力': 'Features', '设备 + App': 'Device + App', '一键查找': 'Find tag',
      '自动记录收纳': 'Auto record', '低电量提醒': 'Low battery alert', '设备联动说明': 'Device link notes',
      '查看真实中国地图接入方案': 'View map integration guide', '请选择': 'Select', '提示': 'Tip',
      '清除': 'Clear', '设置': 'Set', '今天': 'Today', '周一': 'Mon', '周二': 'Tue', '周三': 'Wed',
      '周四': 'Thu', '周五': 'Fri', '周六': 'Sat', '周日': 'Sun', '一': 'M', '二': 'T', '三': 'W',
      '四': 'T', '五': 'F', '六': 'S', '日': 'S', '年': '', '月': '/', '剩余': 'Left',
      '件': 'pc', '瓶': 'bottle', '盒': 'box', '包': 'pack', '袋': 'bag', '个': 'pcs', '已保存': 'Saved',
      '请输入物品名称': 'Enter item name', '已添加': 'Added', '已删除': 'Deleted', '更新说明': 'What is new',
      '搜索物品记录、分类、位置等': 'Search records, categories, locations', '过期日期': 'Expiry',
      '食品': 'Food', '药品': 'Medicine', '化妆品': 'Cosmetics', '衣物': 'Clothes', '文档证件': 'Documents',
      '电子产品': 'Electronics', '文具书籍': 'Stationery', '钥匙锁具': 'Keys', '清洁用品': 'Cleaning',
      '运动用品': 'Sports', '母婴用品': 'Baby', '工具五金': 'Tools', '其他': 'Other',
      '注册': 'Sign up', '未分类': 'Uncategorized', '暂无库存': 'No stock', '暂无活动记录': 'No activity',
      '物品分类': 'Categories', '基础': 'Basic', '通知': 'Notifications', '清空': 'Clear',
      '初出茅庐': 'Rookie', '小有收获': 'Collector', '收纳能手': 'Organizer', '整理达人': 'Sorter', '寻迹大师': 'Master',
      '经典卡面': 'Classic card', '绿叶卡面': 'Green card', '暖黄卡面': 'Amber card', '星蓝卡面': 'Blue card', '金边卡面': 'Gold card',
      '经典头像框': 'Classic frame', '绿叶头像框': 'Green frame', '暖黄头像框': 'Amber frame', '星蓝头像框': 'Blue frame', '金边头像框': 'Gold frame',
      '小猫头像框': 'Cat frame', '小兔头像框': 'Rabbit frame', '小熊头像框': 'Bear frame', '小狐头像框': 'Fox frame',
      '卡面': 'Card skins', '头像框': 'Frames', '动物头像框': 'Animal frames', '等级': 'Levels', '解锁': 'Unlock',
      '状态': 'Status', '位置': 'Location',
      '已解锁': 'Unlocked', '一键收起': 'Collapse', '展开': 'Expand', '库存': 'Stock', '库存状态': 'Stock status',
      '未开封': 'Sealed', '未设置日期': 'No expiry set', '今天到期': 'Due today', '剩 ': 'In ', ' 天': ' days',
      '已过期 ': 'Expired ', '过期日期': 'Expiry date', '物品不存在或已删除': 'Item not found',
      '到期与临期提醒': 'Due and upcoming reminders', '距离下一级还需': 'Items to next level:',
      '已达最高等级': 'Maximum level reached', '* 为必填项，未标注的为选填项': '* Required, everything else optional',
      '输入分类名称': 'Enter category name', '输入单位': 'Enter unit', '天数': 'Days',
      '列表布局': 'List layout', '记录方式': 'Record mode', '单条记录': 'Single record', '合并记录': 'Merged record',
      '首页优先排序': 'Home priority', '按剩余天数': 'By days left', '按库存数量': 'By stock',
      '剩余时间显示': 'Time display', '显示天数': 'Days', '显示百分比': 'Percent',
      '日期格式': 'Date format', '按年-月-日': 'YYYY-MM-DD', '按日/月/年': 'DD/MM/YYYY',
      '统计规则': 'Statistics rule', '按数量统计': 'By quantity', '按种类统计': 'By type',
      '包含子文件夹': 'Include subfolders', '文件夹统计时计入子文件夹': 'Count subfolders in totals',
      '显示已归档': 'Show archived', '归档物品也出现在列表中': 'Archived items appear in the list',
      '包含生产日': 'Include production day', '计算剩余天数时计入生产当天': 'Count production day as day one',
      '当前预览 · ': 'Preview · ', '简洁列表': 'Simple list', '详细列表': 'Detailed list', '画廊卡片': 'Gallery cards',
      '简洁': 'Simple', '详细': 'Detailed', '画廊': 'Gallery', '纯牛奶': 'Milk', '抹茶面膜': 'Green tea mask',
      '冷藏': 'Chilled', '偏好设置保存在本机，仅影响界面显示': 'Preferences stay on this device and only affect the UI',
      '6栋学生宿舍 · 2层 · 101': 'Dorm 6 · Floor 2 · Room 101', '收纳箱 A 标签': 'Storage box A tag',
      '尚未绑定物品 · 储物间 · 未连接': 'Unbound · Storage · Disconnected', '电量 82%': 'Battery 82%',
      '当前为交互演示：标签状态在 App 内模拟。开启蓝牙后可搜索附近标签并模拟连接；接入真实硬件时，标签通过蓝牙广播 ID 与信号强度，App 接收后实现查找、离位判定与自动记录。':
        'Interactive demo: tag status is simulated in the app. Real tags advertise ID and signal strength over Bluetooth for finding, away alerts and auto logging.',
      '当前使用高德地图 URI 直接唤起本机高德 App；未安装时自动回退到网页版。本机版无需申请 Key。':
        'The Amap URI opens the installed app, or falls back to the web version. No API key is required.',
      '按字母排序': 'Sorted A-Z', '输入自定义分类名': 'Enter category name', '请输入文件夹名称': 'Enter folder name',
      '文件夹已添加': 'Category added', '文件夹已存在': 'Category already exists', '已删除，物品已移入其他': 'Deleted; items moved to Other',
      '正在聆听…': 'Listening…', '当前浏览器不支持语音搜索': 'Voice search is not supported here',
      '语音识别失败，请重试': 'Speech recognition failed, please retry', '无法启动语音识别': 'Could not start speech recognition',
      '通知提醒在本机版为演示': 'Notifications are a demo in local mode', '添加设备在本机版为演示': 'Adding devices is a demo in local mode',
      '该功能': 'This feature', '在本机版为演示': ' is a demo in local mode', '本机版无需登录': 'Local mode needs no sign-in',
      '密码已更新': 'Password updated', '两次新密码不一致': 'Passwords do not match', '请填写新密码': 'Enter a new password',
      '注册信息已保存': 'Registration saved', '卡面已更新': 'Card skin updated', '头像框已更新': 'Avatar frame updated',
      '动物头像框已更新': 'Animal frame updated', '请输入文件夹名称': 'Enter a category name',
      '使用指南 · 一步一步学会寻迹': 'Guide · Learn Xunji step by step',
      '第 1 级 · 初出茅庐': 'Level 1 · Rookie', '第 2 级 · 小有收获': 'Level 2 · Collector',
      '第 3 级 · 收纳能手': 'Level 3 · Organizer', '第 4 级 · 整理达人': 'Level 4 · Sorter',
      '第 5 级 · 寻迹大师': 'Level 5 · Master',
      '第 ': 'Step ', ' 步 / 共 ': ' of ', ' 步': '', '上一步': 'Previous', '下一步': 'Next', '开始使用': 'Get started',
      '每页操作演示': 'Page-by-page walkthrough', '首页 · 找到全部物品': 'Home · Find all items',
      '在首页搜索框输入关键词，右侧排序按钮可切换排序，一键收起可压缩卡片高度。': 'Type in the search box, change sorting, or collapse cards to fit more items.',
      '搜索 · 语音输入': 'Search · Voice input', '点击搜索框后点按麦克风，说出物品名称即可自动填入搜索框。': 'Tap the search box, then the microphone, and speak an item name to fill the search field.',
      '新增 · 建立物品档案': 'Add · Create an item', '点底部绿色加号，填写名称、分类、数量、日期，拍照可选，右上角保存。': 'Tap the green plus, fill name, category, quantity and dates, optionally add photos, then tap Save.',
      '联动 · 地图与设备': 'Link · Map and devices', '查看实时位置，展开地图，或用高德地图打开；设备图标可换成喜欢的小动物。': 'View your location, expand the map, open Amap, or switch device icons to an animal.',
      '我的 · 个性化设置': 'Me · Personalize', '修改昵称头像、字体颜色语言，单独开启老年模式，设置提醒时间与通知时间。': 'Edit profile, fonts, theme and language; enable elder mode separately and set reminder times.',
      '侧栏 · 分类与状态': 'Sidebar · Categories', '左滑或点菜单打开侧栏，可按状态良好、临期、过期、已开封、库存和回收站筛选。': 'Open the sidebar to filter by good, expiring, expired, opened, stock and trash.',
      '成就 · 等级与装扮': 'Achievements · Levels', '等级横向一排展示，解锁卡面、头像框和动物头像框后点按即可更换。': 'Levels appear in one row; unlock and tap card skins, avatar frames and animal frames.',
      '登录': 'Sign in', '账号': 'Account', '请输入账号': 'Enter account', '手机号或邮箱': 'Account', '请输入手机号或邮箱': 'Enter account', '密码': 'Password', '请输入密码': 'Enter password', '请再次输入密码': 'Confirm password',
      '注册并进入': 'Sign up & continue', '登录并继续': 'Sign in & continue', '本机演示账号，数据仅保存在此设备': 'Local demo account. Data stays on this device.',
      '物品定位与声音呼唤助手': 'Item locator and voice caller', '跳过': 'Skip', '两次密码不一致': 'Passwords do not match', '注册成功': 'Account created', '登录成功': 'Signed in',
      '欢迎使用寻迹': 'Welcome to Xunji', '底部只有设备 / 声音 / 设置三个入口。先停在设备页，学会看定位。': 'There are only three tabs: Devices, Sound and Settings. Stay on Devices first to learn the map.',
      '地图与双定位': 'Map and two locations', '进入设备页就显示地图。手机气泡是您的 GPS 位置，小猫气泡是设备位置；距离不为 0 米时按各自坐标显示，距离 0 米时只显示一个圆点。': 'The map opens immediately. The phone bubble is your GPS location and the cat bubble is the device. At non-zero distance each marker stays at its own coordinates; at 0 m only one dot is shown.',
      '地图与卫星': 'Map and satellite', '右上角切换地图 / 卫星底图；点“选择地图”可切换高德或腾讯地图。': 'Use the top-right switch for Map / Satellite. Tap Map options to choose Amap or Tencent.',
      '刷新与导航': 'Refresh and navigate', '刷新位置会更新手机 GPS；物品导航会按当前地图打开到设备位置。': 'Refresh updates your phone GPS; Item navigation opens the current map to the device.',
      '设备面板': 'Device panel', '从底部设备上拉，可绑定或修改绑定，查看电量、在线状态和定位时间。': 'Pull up the bottom device panel to bind or edit a device, check battery, online status and location time.',
      '声音 · 呼唤物品': 'Sound · Call an item', '输入物品名并保存，再用点击呼唤或语音呼唤让它发声；也可以直接问“手机在哪里”。': 'Save an item name, then tap Call or use Voice call to make it sound. You can also ask "Where is my phone?".',
      '逐物品自定义': 'Per-item settings', '已保存物品每行都有自定义，可单独设置唤醒词、回复、音色、欢迎语音、退出语音和识别语言。': 'Each saved item has its own wake word, reply, voice tone, welcome voice, exit voice and recognition language.',
      '设置与指南': 'Settings and guide', '设置里可调整字体、颜色、语言与通知中心，随时重新打开本使用指南。': 'Adjust font, theme, language and notification center in Settings, and reopen this guide anytime.',
      '准备就绪。以后从设备页看定位、从声音页呼唤物品、从设置页改偏好。': 'All set. Use Devices for location, Sound for calling items and Settings for preferences.',
      '准备就绪，开始记录吧': 'All set. Start organizing!',
      '我': 'Me', ' 件': ' pcs', '件 ›': 'pc ›',
      '年-月-日': 'YYYY-MM-DD', '日/月/年': 'DD/MM/YYYY',
      'App 呼叫标签，标签发声发光，按信号强弱找到物品。': 'The app calls the tag; it beeps and flashes so you can follow signal strength.',
      '物品离开设定区域时自动提醒，防止遗忘或丢失。': 'Get an alert when an item leaves its set area.',
      '标签回到收纳区域时，自动更新收纳时间。': 'Storage time updates when the tag returns to its area.',
      '标签电量不足时提示更换，避免关键时刻失联。': 'A low-battery alert reminds you to replace the tag.',
      '到期预警': 'Expiry alert', '有': '', '件物品已过期，请尽快处理': 'items expired, please handle soon',
      '另有': 'plus', '件临近过期': 'expiring soon', '查看': 'View', '已读': 'Mark read',
      '展开': 'Expand', '收起': 'Collapse',
      '鸡蛋': 'Eggs', '全脂牛奶': 'Whole milk', '纯牛奶 250ml': 'Milk 250ml',
      '维生素C片': 'Vitamin C tablets', '防晒霜': 'Sunscreen', '全麦面包': 'Whole wheat bread',
      '枚': 'pc', '支': 'tube', '卷': 'roll', '块': 'piece', '罐': 'can',
      '杯': 'cup', '桶': 'bucket', '节': 'section', '粒': 'capsule',
      '通知中心': 'Notification center', '查看过期与系统消息': 'View expiry and system messages',
      '距离过期还有': 'Expires in', '库存不足，仅剩': 'Low stock, only', '昨天': 'Yesterday',
      '暂无通知': 'No notifications', '系统': 'System', '过期': 'Expired', '天': 'days',
      '时': 'Hour', '分': 'Minute', '上午': 'AM', '下午': 'PM',
      '到期提醒': 'Expiry alerts', '删除提醒': 'Dismiss alert', '返回首页': 'Back to Home',
      '只删除提醒，不会删除物品；不点删除直接返回，提醒仍会保留在首页。': 'Dismiss the alert only; the item stays. Go back without dismissing and the alert remains on Home.',
      '适中放大 · 高对比 · 简化功能': 'Moderate zoom, high contrast, simpler layout',
      '物品实时地图': 'Live item map', '已获取我的位置': 'My location ready', '尚未获取我的位置': 'My location not available yet',
      '正在请求定位权限…': 'Requesting location access…', '定位权限未允许，请在浏览器地址栏允许定位': 'Location blocked. Allow location from the address bar.',
      '定位失败，请允许浏览器定位或开启系统定位服务': 'Location failed. Allow browser location or enable system location service.',
      '开启我的定位': 'Enable my location', '重新开启定位': 'Retry location',
      '刷新位置': 'Refresh', '物品导航': 'Item navigation', '全屏地图': 'Fullscreen map', '选择地图': 'Map options',
      '地图': 'Map', '卫星': 'Satellite',
      '查找位置': 'Find me', '选择图案': 'Choose icon', '修改绑定': 'Edit binding', '离开提醒': 'Away alert', '删除绑定': 'Remove binding', '已绑定': 'Bound',
      '选择或新建要绑定的物品': 'Select or create an item to bind', '物品名称（新建时填写）': 'Item name (for new items)',
      '拍照 / 从相册选择（可裁剪）': 'Take photo / Choose from album (crop available)',
      '选好照片后可选择“直接使用”或“自定义裁剪”，裁剪后会显示在物品定位旁边。': 'After choosing a photo, use it directly or crop it. The result appears beside the item marker.',
      'AI 识别物品名称': 'AI recognize item name', '设备编号和密码': 'Device ID and password', '设备编号': 'Device ID', '设备密码': 'Device password',
      '云端服务地址已内置，只需填写设备号和密码。验证正确后会显示定位地图，并自动生成分享码。': 'The cloud service URL is built in. Just enter the device ID and password. After verification, the map appears and a share code is generated.',
      '完成绑定': 'Done', '定位移动提醒': 'Location movement alert', '物品定位更新移动了的话，会收到提醒。': 'You will be alerted when the item location changes.',
      '大字': 'Large', '半粗': 'Medium', '加粗': 'Bold', '暖白': 'Warm white', '浅绿': 'Light green', '夜间': 'Dark',
      '打开地图，按你当前位置到物品位置规划路线。': 'Open the map and plan a route from your location to the item.',
      '一键打开地图，直接导航到物品当前位置。': 'Open the map with one tap and navigate to the item.',
      '更新': 'Update', '显示补货数量标签': 'Show restock label', '补货': 'Restock', '查看照片': 'View photo',
      '高德地图': 'Amap', '百度地图': 'Baidu Maps', '腾讯地图': 'Tencent Maps',
      '打开': 'Open', '导航到物品当前位置': ' to the item', '已切换地图': 'Map switched'
    }
  };

  Object.assign(I18N.en, {
    '刚刚': 'Just now', ' 分钟前': ' min ago', ' 小时前': ' hr ago', ' 天前': ' days ago', ' 个月前': ' months ago',
    ' 米': ' m', ' 公里': ' km', '约 ': 'about ', '我到物品约 ': 'About ', '距你': 'About ', '获取中': 'Locating',
    '等待刷新定位': 'Waiting for location refresh', '距离手机已超过 60 米': ' is more than 60 m from your phone',
    '⚠ 离开提醒': '⚠ Away alert', '电量 --': 'Battery --',
    '语音搜索': 'Voice search', '多选': 'Select', '知道了': 'Got it', '关闭': 'Close', '添加照片': 'Add photo',
    '请输入原密码': 'Enter old password', '请输入新密码': 'Enter a new password', '请再次输入新密码': 'Confirm new password',
    '请粘贴正确的设备定位分享链接（含 id 参数）': 'Paste a valid device location link with an id parameter',
    '定位器设置已保存': 'Locator settings saved', '分享链接无效': 'Invalid share link',
    '读取位置失败：': 'Failed to read location: ', '网络错误': 'Network error', '位置已更新': 'Location updated',
    '当前浏览器不支持获取位置': 'This browser does not support location access',
    '离开提醒定位已开启': 'Away alert location enabled', '离开提醒已关闭': 'Away alert disabled',
    '百度地图未能加载': 'Baidu Maps failed to load', '重试百度地图': 'Retry Baidu Maps', '改用高德地图': 'Use Amap instead',
    '请检查地图域名 Referer 白名单后重试，或改用高德地图。': 'Check the map Referer whitelist and retry, or switch to Amap.',
    '百度地图瓦片加载失败，请检查 Referer 白名单': 'Baidu map tiles failed to load; check the Referer whitelist',
    '绑定已删除': 'Binding removed', '请先输入物品名称': 'Enter an item name first',
    '已保存物品名称': 'Item name saved', '请输入要呼唤的物品名称': 'Enter the item name to call',
    '请先拍照或选择物品照片': 'Take or choose an item photo first', '请选择物品或填写物品名称': 'Select an item or enter its name',
    '请输入设备编号': 'Enter the device ID', '请输入设备密码': 'Enter the device password',
    '设备号或密码不正确': 'Incorrect device ID or password', '设备已保存到本机': 'Device saved on this device',
    '正在同步云端…': 'Syncing to cloud…', '云端绑定成功，分享码：': 'Cloud binding saved. Share code: ',
    '本机已保存，云端失败：': 'Saved locally; cloud failed: ', '请输入分享码，或设备号和密码': 'Enter a share code, or device ID and password',
    '正在连接设备…': 'Connecting to device…', '已连接：': 'Connected: ', '连接失败：': 'Connection failed: ',
    ' 张图片': ' images', ' 项': ' items', '图片加载中，请稍后重试': 'Image is loading, please retry',
    '裁剪失败，请重试': 'Crop failed, please retry', '头像已裁剪更新': 'Avatar cropped and updated',
    '物品照片已裁剪': 'Item photo cropped', '已裁剪并添加照片': 'Cropped and added photo',
    '已移入回收站': 'Moved to trash', '已彻底删除': 'Deleted permanently', '已恢复': 'Restored',
    '当前浏览器不支持语音搜索，请用 Chrome 或 Safari 打开': 'Voice search is unavailable here; open in Chrome or Safari',
    '请允许浏览器使用麦克风权限': 'Allow microphone access in your browser',
    '没有听到声音，请靠近麦克风再试': 'No speech heard; move closer to the microphone and retry',
    '语音识别需要联网，请检查网络': 'Speech recognition needs internet; check your connection',
    '未识别到内容，请再试一次': 'Nothing recognized, please try again',
    '无法启动麦克风，请检查权限': 'Could not start the microphone; check permissions',
    '语音识别已取消': 'Speech recognition cancelled', '没有找到麦克风，请检查设备': 'No microphone found; check your device',
    '语音识别语法错误': 'Speech recognition grammar error', '不支持该识别语言': 'This recognition language is not supported',
    '浏览器拒绝了麦克风权限，请在网站设置中允许麦克风': 'Microphone access was denied; allow it in site settings',
    '语音识别繁忙，请稍后再试': 'Speech recognition is busy; try again later', '语音识别失败，请重试': 'Recognition failed; please try again',
    '请先输入要新建的内容': 'Type the new preset first', '请输入新内容': 'Enter new text', '已新建并保存': 'Created and saved',
    '音色已保存': 'Voice tone saved', '识别语言已保存': 'Recognition language saved', '声音设置已保存': 'Sound settings saved',
    '请先刷新设备位置': 'Refresh the device location first', '请先绑定并刷新物品位置': 'Bind and refresh the item location first',
    '请先保存并刷新位置': 'Save and refresh the location first', '已清除定位器链接': 'Locator link cleared',
    '请先选择要删除的设备': 'Select the device to remove first', '已退出登录': 'Signed out',
    '头像已更新': 'Avatar updated', '已添加物品照片': 'Item photo added', '已清空搜索历史': 'Search history cleared',
    '提醒已删除，物品已保留': 'Alert dismissed; the item was kept', '正在检查更新…': 'Checking for updates…',
    '已保存：': 'Saved: ', '当前浏览器不支持发声，请换用手机浏览器': 'Audio is unavailable; use a mobile browser',
    '已发出提示音：': 'Played tone: ', '发声失败，请检查浏览器声音权限': 'Audio failed; check browser sound permissions',
    '正在回应：': 'Replying: ', '已发出声音回应：': 'Voice reply played: ', '正在唤醒…': 'Waking up…',
    '手机在这里，请来找我': 'Your phone is here, come find me',
    '当前浏览器不支持语音识别，请用 Chrome 或 Safari 打开': 'Voice recognition is unavailable; use Chrome or Safari',
    '正在聆听，请说出唤醒词和物品名称…': 'Listening… say the wake word and item name',
    '没有听清，请再说一次': 'Could not hear that, please try again', '语音识别失败：': 'Recognition failed: ',
    '未知错误': 'Unknown error', '已结束聆听': 'Stopped listening', '无法启动语音识别': 'Could not start speech recognition',
    '正在呼叫：': 'Calling: ', '响铃中…': 'Ringing…', '呼唤中': 'Calling', '呼叫': 'Call', '取消呼叫': 'Cancel call',
    '新建绑定': 'New binding', '更新绑定': 'Update binding', '选择要修改的物品': 'Select the item to edit',
    '物品信息': 'Item info', '连接别人的设备': 'Connect another device',
    '推荐：输入机主给你的分享码': 'Recommended: enter the share code from the owner', '分享码': 'Share code',
    '或者输入设备号和密码': 'Or enter the device ID and password',
    '连接成功后，刷新位置会直接读取这台设备的实时位置，并显示你到设备的距离。': 'Once connected, refreshing reads this device location and shows your distance to it.',
    '连接设备': 'Connect device', '未识别物品': 'Unrecognized item',
    '本地识别未匹配，请手动填写名称': 'No local match; enter the name manually', 'AI 识别为：': 'AI recognized: ',
    '懒羊羊': 'Lazy Sheep', '花花': 'Huahua', '乐乐': 'Lele',
    '小寻': 'Xiao Xun', '喂寻迹': 'Hey Xunji', '我在这里，{物品}，请来找我': 'I am here, {item}, come find me',
    '通用设置：新物品默认使用': 'General: used by new items by default', '繁體中文': 'Traditional Chinese',
    '请先输入要删除的内容': 'Enter the item to delete first', '忘记密码？': 'Forgot password?', '已清除本机账号，请重新注册': 'Local account cleared. Please sign up again.',
    '我在': 'I am here', '寻迹寻迹': 'Xunji Xunji', '你好寻迹': 'Hello Xunji',
    '说“寻迹寻迹”唤醒，再说“帮我找手机”': 'Say "Xunji Xunji" to wake, then "Find my phone"',
    '选择图标': 'Choose icon',
    '剩余': 'Remaining', '退出': 'Exit', '全览': 'Overview',
    '高德路线规划失败，请检查网络': 'Amap route planning failed; check your network',
    '设备号': 'Device ID', '我到物品距离': 'Distance to item', '我的位置': 'My location', '地点': 'Place',
    '高德地图加载失败': 'Amap failed to load', '请检查网络或高德地图 Key 配置': 'Check your network or Amap key configuration',
    '请检查网络、高德 Key 配置，或把当前域名加入高德控制台的域名白名单': 'Check your network and Amap key, or add this domain to the Amap console whitelist',
    '尚未配置高德地图 Key': 'Amap key is not configured', '高德地图脚本加载失败': 'Amap script failed to load',
    '本地导航路线': 'Local navigation', '正在规划真实路线…': 'Planning the real route…', '全程': 'Total', '约': 'about',
    '公里': ' km', '米': ' m', '分钟': ' min',
    '路线已显示在地图上': 'Route is shown on the map', '正在规划真实路线': 'Planning the real route…', '已关闭本地导航': 'Local navigation closed',
    '在本地地图查看导航路线': 'View the route on the local map', '已在本地地图标出到物品的路线': 'Route to the item is marked on the local map',
    '请先获取我的位置': 'Get your location first',
    '回到当前位置': 'Back to my location', '已回到当前位置': 'Back at your location', '定位精度': 'Accuracy',
    '存放位置': 'Storage place', '备注': 'Note', '设为导航目的地': 'Set as destination',
    '选择导航物品': 'Choose an item', '缺少经纬度，点击补充位置信息': 'No coordinates yet. Tap to add them',
    '补充位置信息': 'Add location', '步行导航到物品': 'Walk to this item', '暂无物品': 'No items yet',
    '使用设备实时位置步行导航': 'Walk to the live device position', '已绑定物品': 'Bound item',
    '结束导航': 'End navigation', '已结束导航': 'Navigation ended', '起点': 'Start',
    '当前没有经纬度。请从高德地图查询该地点的经纬度后手动填写，系统不会自动生成坐标。': 'No coordinates yet. Look up the place on Amap and enter them manually; coordinates are never generated automatically.',
    '呼叫手机': 'Call my phone', '正在识别…': 'Recognizing…', '，置信度 ': ' (confidence ',
    '模型加载失败，已使用本地识别': 'Model unavailable; used local recognition',
    '来了，请稍等': 'Coming, please wait', '我马上到': 'I am on my way',
    '你好，寻迹已就绪': 'Hello, Xunji is ready', '再见，已退出寻迹': 'Goodbye, Xunji is off',
    '定位接口返回异常': 'Location service returned an error', '分享已过期或参数无效': 'Share link expired or invalid',
    '设备暂无定位数据': 'No location data for this device', '暂无到期提醒': 'No expiry alerts',
    '清除搜索': 'Clear search', '找到': 'Found', '自定义 ·': 'Custom ·',
    '按状态快速查看物品': 'Quickly filter items by status',
    '欢迎使用寻迹，所有数据仅保存在本机': 'Welcome to Xunji. All data stays on this device.',
    '绑定后地图按你手机当前位置规划到物品位置的路线，并可全屏查看；距离按当前位置计算。当前支持高德 / 腾讯地图；直接打开导航不需要额外密钥，如果要内嵌或调用对应路线 API，才需要申请密钥。': 'After binding, the map plans a route from your phone to the item and supports fullscreen view. Distance is calculated from your current location. Amap and Tencent Maps are supported; opening navigation needs no key, while embedded maps or routing APIs require one.',
    '确认新密码': 'Confirm new password', '返回登录': 'Back to sign in', '密码至少6位': 'Password must be at least 6 characters',
    '新密码已设置': 'New password saved', '原密码不正确': 'Current password is incorrect', '密码不正确': 'Incorrect password',
    '步行': 'Walk', '驾车': 'Drive', '骑行': 'Ride', '实时导航': 'Live navigation',
    '开始实时导航': 'Start live navigation', '路线模式': 'Route mode', '请先刷新位置': 'Refresh your location first',
    '开始导航': 'Start navigation', '导航中': 'Navigating', '到达目的地': 'Destination reached',
    '沿当前道路行驶': 'Continue on the current road', '剩余': 'Remaining', '已到达目的地': 'Destination reached',
    '请先刷新位置并规划路线': 'Refresh your location and plan a route first', '路线尚未规划完成': 'Route is not ready yet',
    '已开始导航，沿路线前往': 'Navigation started. Heading to', '已结束实时导航': 'Live navigation ended',
    '已根据当前位置重新规划路线': 'Route recalculated from your current position',
    '高德步行导航已打开': 'Amap walking navigation opened', '高德驾车导航已打开': 'Amap driving navigation opened',
    '高德骑行导航已打开': 'Amap cycling navigation opened', '正在规划真实路线…': 'Planning the real route…',
    '左转': 'Turn left', '右转': 'Turn right', '直行': 'Go straight', '掉头': 'Make a U-turn',
    '继续前行': 'Continue ahead', '前方': 'Ahead ', '即将到达': 'Almost there',
    '剩余距离': 'Remaining distance', '剩余时间': 'Remaining time', '预计到达': 'ETA',
    '语音开关': 'Voice', '语音播报已开启': 'Voice guidance on', '语音播报已关闭': 'Voice guidance off',
    '已绑定设备': 'Bound device', '暂无可导航的设备': 'No device available for navigation',
    '请先绑定设备并刷新物品位置，再开始导航。': 'Bind a device and refresh its location before navigating.',
    '设备暂无定位数据，请先刷新设备位置': 'No location from the device. Refresh its location first.',
    '已结束导航': 'Navigation ended', '您已到达目的地': 'You have arrived at your destination',
    '正在获取我的位置…': 'Getting your location…', '已回到当前位置': 'Back to your location',
    '路线全览': 'Route overview', '导航目标': 'Destination',
    '已行走(m)': 'Walked (m)', '已用时': 'Elapsed', '退出': 'Exit', '继续导航': 'Resume',
    '朝向': 'Heading', '北': 'N', '东北': 'NE', '东': 'E', '东南': 'SE',
    '南': 'S', '西南': 'SW', '西': 'W', '西北': 'NW',
    '预计': 'ETA ', '到达': ' arrival', '取消全览': 'Exit overview'
  });

  /* ---------------- 状态 ---------------- */
  var state = {
    view: 'link',            // link / sound / me / form / prefs / categoryManage / itemDetail
    category: 'all',
    searchQuery: '',
    searchHistory: [],
    searchHistoryExpanded: false,
    notificationTab: 'all',
    meCollapsed: { ui: false, features: false },
    searchFocused: false,
    recognizing: false,
    sidebarOpen: false,
    sheet: null,
    overlay: null,
    editingId: null,
    currentId: null,
    formDraft: null,
    sortRule: 'name',
    compact: false,
    detailCollapsed: false,
    multiSelect: false,
    selectedIds: [],
    link: { mapExpanded: false, icon: '🐱' },
    tutorialStep: 0,
    tutorialDone: false,
    auth: null,
    authMode: 'login',
    passwordMode: 'change',
    passwordAccount: '',
    pref: null,
    folders: [],
    alertDismissed: '',
    alertDeletedIds: [],
    viewStack: [],
    autoCenteredOnMe: false,
    bt: { device: null, server: null, characteristic: null, connected: false, connecting: false, status: '' },
    homeQuery: '',
    homeFocused: false,
    categoryFrom: '',
    categoryAllFromQuick: false,
    groupCategory: '',
    locatorShare: '',
    locatorApi: '',
    locatorFix: null,
    locatorLoading: false,
    locatorAutoTried: false,
    locatorDistance: null,
    locatingMe: false,
    myPos: null,
    myGeoStatus: 'idle',
    myGeoAutoTried: false,
    deviceBind: null,
    deviceVerified: false,
    bindDraft: null,
    bindMode: 'new',
    deviceApi: DEFAULT_DEVICE_API,
    deviceShareCode: '',
    crop: null,
    mapLayerKind: 'road',
    soundSettingKey: 'wake',
    soundScopeItem: '',
    soundAddingPreset: false,
    callPopup: null,
    callPopupTimer: null,
    voiceListening: false,
    voiceRecognition: null,
    voiceAwakeUntil: 0,
    baiduFailed: false,
    mapProvider: 'amap',
    localNavigating: false,
    routeInfo: null,
    navMode: 'walk',
    navItemId: null,
    guiding: false,
    guideSegments: [],
    guideRouteLength: 0,
    guideTraveled: 0,
    guideRemaining: 0,
    guideNextDistance: 0,
    guideStepIndex: 0,
    guideLastStep: -1,
    guideLastReplan: 0,
    guideTimer: null,
    guideVoiceOn: true,
    guideSpokenStep: -1,
    guideVoiceStage: -1,
    navFollowing: true,
    navOverview: false,
    navHeading: 0,
    navHeadingWatch: null,
    navStartedAt: 0,
    myGeoAccuracy: null,
    amapGeo: null,
    amapGeoWatch: null,
    navBrowserWatch: null,
    leaflet: { small: {}, full: {} },
    leaveAlertEnabled: (function () { try { return localStorage.getItem(LEAVE_ALERT_KEY) === '1'; } catch (e) { return false; } })(),
    leaveAlertTriggered: false,
    leaveAlertWatch: null,
    deleteMode: false,
    selectedDevices: {},
    deviceCollapsed: false
  };

  /* ---------------- 工具 ---------------- */
  function $(sel) { return document.querySelector(sel); }
  function fixText(s) { return String(s == null ? '' : s).split('派境').join('环境艺术学院'); }
  function escapeHTML(s) {
    return fixText(s).replace(/[&<>"']/g, function (c) {
      return ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c];
    });
  }
  function fixRenderedText(root) {
    if (!root || !document.createTreeWalker || !window.NodeFilter) return;
    var walker = document.createTreeWalker(root, window.NodeFilter.SHOW_TEXT, null, false);
    var nodes = [];
    while (walker.nextNode()) nodes.push(walker.currentNode);
    nodes.forEach(function (n) {
      var value = String(n.nodeValue || '');
      if (value.indexOf('派境') >= 0) n.nodeValue = value.split('派境').join('环境艺术学院');
    });
  }
  function pad(n) { return n < 10 ? '0' + n : '' + n; }
  function todayStr() { var d = new Date(); return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()); }
  function formatDate(str, fmt) {
    if (!str) return '—';
    var p = String(str).split('-'); if (p.length < 3) return str;
    if ((fmt || state.pref.dateFormat) === 'dmy') return p[2] + '/' + p[1] + '/' + p[0].slice(2);
    return p[0] + '-' + p[1] + '-' + p[2];
  }
  function formatDotDate(str) {
    if (!str) return '—';
    var p = String(str).split('-');
    return p.length >= 3 ? p[0] + '.' + p[1] + '.' + p[2] : str;
  }
  function timeAgo(ts) {
    if (!ts) return '';
    var diff = Math.max(0, Math.floor((Date.now() - Number(ts)) / 60000));
    if (diff < 1) return tr('刚刚');
    if (diff < 60) return tr(diff + ' 分钟前');
    var h = Math.floor(diff / 60);
    if (h < 24) return tr(h + ' 小时前');
    var d = Math.floor(h / 24);
    if (d < 30) return tr(d + ' 天前');
    return tr(Math.floor(d / 30) + ' 个月前');
  }
  function weekdayCN(str) {
    if (!str) return '';
    var d = new Date(str + 'T00:00:00');
    return ['周日', '周一', '周二', '周三', '周四', '周五', '周六'][d.getDay()] || '';
  }
  function uid() { return 'i' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6); }
  function daysUntil(dateStr, includeProduceDay) {
    if (!dateStr) return null;
    var target = new Date(dateStr + 'T00:00:00');
    var now = new Date(); now.setHours(0, 0, 0, 0);
    var diff = Math.round((target - now) / 86400000);
    if (includeProduceDay && state.pref && state.pref.includeProduceDay) diff += 0;
    return diff;
  }
  function randomAnimal() { return ANIMAL_ICONS[Math.floor(Math.random() * ANIMAL_ICONS.length)]; }
  function toast(msg) {
    var root = $('#toast-root'); if (!root) return;
    var text = tr(msg);
    var isError = /失败|不支持|无法|不一致|请输入|请填写/.test(msg);
    var el = document.createElement('div');
    el.className = 'toast' + (isError ? ' toast-error' : '');
    el.textContent = (isError ? '' : '✓ ') + text;
    root.appendChild(el);
    setTimeout(function () { el.remove(); }, isError ? 2600 : 3600);
  }
  function vibrate(pattern) { try { navigator.vibrate && navigator.vibrate(pattern || 12); } catch (e) {} }
  function currentLang() {
    var lang = (state.pref && state.pref.language) || 'system';
    if (lang !== 'system') return I18N[lang] ? lang : 'zh-CN';
    var nav = (navigator.language || 'zh-CN').toLowerCase();
    if (nav.indexOf('zh-tw') >= 0 || nav.indexOf('zh-hk') >= 0) return 'zh-TW';
    if (nav.indexOf('en') === 0) return 'en';
    return 'zh-CN';
  }
  function tr(text) {
    var lang = currentLang();
    if (lang === 'zh-CN') return fixText(text);
    var dict = I18N[lang] || {};
    var value = fixText(text);
    if (dict[value]) return dict[value];
    Object.keys(dict).forEach(function (k) {
      if (k.length > 1) value = value.split(k).join(dict[k]);
    });
    return value;
  }
  var SPEECH_ERROR_CN = {
    'aborted': '语音识别已取消',
    'audio-capture': '没有找到麦克风，请检查设备',
    'bad-grammar': '语音识别语法错误',
    'language-not-supported': '不支持该识别语言',
    'network': '语音识别需要联网，请检查网络',
    'no-speech': '没有听到声音，请靠近麦克风再试',
    'not-allowed': '请允许浏览器使用麦克风权限',
    'service-not-allowed': '浏览器拒绝了麦克风权限，请在网站设置中允许麦克风',
    'busy': '语音识别繁忙，请稍后再试',
    'unknown': '未知错误'
  };
  function speechErrorText(code) {
    var c = String(code || 'unknown');
    return tr(SPEECH_ERROR_CN[c] || c);
  }
  function applyI18n(root) {
    var lang = currentLang();
    if (!root || lang === 'zh-CN' || !document.createTreeWalker || !window.NodeFilter) return;
    var walker = document.createTreeWalker(root, window.NodeFilter.SHOW_TEXT, null, false);
    var nodes = [];
    while (walker.nextNode()) nodes.push(walker.currentNode);
    nodes.forEach(function (n) {
      var original = String(n.nodeValue || '');
      if (!original.trim()) return;
      var converted = tr(original.trim());
      if (converted !== original.trim()) n.nodeValue = original.replace(original.trim(), converted);
    });
    var els = root.querySelectorAll ? root.querySelectorAll('[placeholder], [title], [aria-label]') : [];
    Array.prototype.forEach.call(els, function (el) {
      ['placeholder', 'title', 'aria-label'].forEach(function (attr) {
        var v = el.getAttribute && el.getAttribute(attr);
        if (v) el.setAttribute(attr, tr(v));
      });
    });
  }
  function applyTheme() {
    var root = document.documentElement;
    if (!root || !state.pref) return;
    root.setAttribute('data-theme', state.pref.theme || 'mono');
    root.setAttribute('data-font', state.pref.fontSize || 'standard');
    root.setAttribute('data-weight', state.pref.fontWeight || 'standard');
    root.setAttribute('data-elder', state.pref.meSettings && state.pref.meSettings.elder ? '1' : '0');
  }
  function getLevel() {
    var count = getItems().filter(function (it) { return !it.trashed; }).length;
    var level = ACHIEVEMENT_LEVELS[0];
    ACHIEVEMENT_LEVELS.forEach(function (l) { if (count >= l.need) level = l; });
    return level;
  }

  /* ---------------- 数据层（本地存储） ---------------- */
  function loadDB() {
    try {
      var raw = localStorage.getItem(DB_KEY);
      if (raw) {
        var db = JSON.parse(raw);
        if (db && Array.isArray(db.items)) return db;
      }
    } catch (e) {}
    // 仅在完全没有本地存档时返回示例物品；示例不写回存储，绝不覆盖用户已保存的数据
    return { items: JSON.parse(JSON.stringify(DEFAULT_ITEMS)), history: [], folders: DEFAULT_CATEGORIES.slice() };
  }
  function saveDB(db) { try { localStorage.setItem(DB_KEY, JSON.stringify(db)); } catch (e) {} }
  function loadAuth() {
    try {
      var raw = localStorage.getItem(AUTH_KEY);
      var a = raw ? JSON.parse(raw) : null;
      return a && a.user ? a : null;
    } catch (e) { return null; }
  }
  function saveAuth() { try { localStorage.setItem(AUTH_KEY, JSON.stringify(state.auth)); } catch (e) {} }
  function passwordHash(text) {
    var s = 'xunji|' + String(text || '');
    var h1 = 5381, h2 = 52711;
    for (var i = 0; i < s.length; i++) {
      var c = s.charCodeAt(i);
      h1 = ((h1 << 5) + h1 + c) >>> 0;
      h2 = ((h2 << 5) + h2 + c) >>> 0;
    }
    return h1.toString(36) + '-' + h2.toString(36);
  }
  function loadPasswords() {
    try { return JSON.parse(localStorage.getItem(PASSWORD_KEY) || '{}') || {}; } catch (e) { return {}; }
  }
  function savePasswords(map) { try { localStorage.setItem(PASSWORD_KEY, JSON.stringify(map)); } catch (e) {} }
  function accountKey(user) { return String(user || '').trim().toLowerCase(); }
  function validAccount(user) {
    var s = String(user || '').trim();
    return /^1[3-9]\d{9}$/.test(s) || /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(s);
  }
  function loadTutorialDone() {
    try { return localStorage.getItem(TUTORIAL_KEY) === '1'; } catch (e) { return false; }
  }
  function saveTutorialDone() { try { localStorage.setItem(TUTORIAL_KEY, state.tutorialDone ? '1' : '0'); } catch (e) {} }
  var REMOVED_WAKE_WORDS = ['Xunji Xunji', 'Xunji', 'Hey Xunji', 'Hello Xunji'];
  function withDefaultWakeWords(list) {
    var arr = Array.isArray(list) ? list.filter(function (w) { return REMOVED_WAKE_WORDS.indexOf(w) < 0; }) : [];
    DEFAULT_PREF.soundWakeWords.forEach(function (w) { if (arr.indexOf(w) < 0) arr.push(w); });
    return arr;
  }
  function loadPref() {
    try {
      var raw = localStorage.getItem(PREF_KEY);
      if (raw) {
        var p = JSON.parse(raw);
        var merged = Object.assign({}, DEFAULT_PREF, p);
        merged.meSettings = Object.assign({}, DEFAULT_PREF.meSettings, p.meSettings || {});
        merged.soundItemNames = Array.isArray(p.soundItemNames) ? p.soundItemNames.slice() : DEFAULT_PREF.soundItemNames.slice();
        merged.soundWakeWords = withDefaultWakeWords(p.soundWakeWords);
        merged.soundItems = Object.assign({}, DEFAULT_PREF.soundItems, p.soundItems || {});
        return merged;
      }
    } catch (e) {}
    var fresh = Object.assign({}, DEFAULT_PREF);
    fresh.soundItemNames = DEFAULT_PREF.soundItemNames.slice();
    fresh.soundWakeWords = withDefaultWakeWords(DEFAULT_PREF.soundWakeWords);
    fresh.soundItems = Object.assign({}, DEFAULT_PREF.soundItems);
    return fresh;
  }
  function savePref() { try { localStorage.setItem(PREF_KEY, JSON.stringify(state.pref)); } catch (e) {} }
  function loadSearchHistory() {
    try {
      var raw = localStorage.getItem(HISTORY_KEY);
      var arr = raw ? JSON.parse(raw) : [];
      return Array.isArray(arr) ? arr.slice(0, 10) : [];
    } catch (e) { return []; }
  }
  function saveSearchHistory() { try { localStorage.setItem(HISTORY_KEY, JSON.stringify(state.searchHistory)); } catch (e) {} }
  function pushSearchHistory(q) {
    var word = String(q || '').trim(); if (!word) return;
    state.searchHistory = [word].concat(state.searchHistory.filter(function (h) { return h !== word; })).slice(0, 10);
    saveSearchHistory();
  }
  function getItems() { return loadDB().items || []; }
  function findItem(id) { var list = getItems(); for (var i = 0; i < list.length; i++) { if (list[i].id === id) return list[i]; } return null; }
  function upsertItem(item) {
    item.updatedAt = Date.now();
    if (!item.createdAt) item.createdAt = item.updatedAt;
    var db = loadDB();
    var idx = -1;
    for (var i = 0; i < db.items.length; i++) { if (db.items[i].id === item.id) { idx = i; break; } }
    if (idx >= 0) db.items[idx] = item; else db.items.unshift(item);
    db.history = db.history || [];
    var cutoff = Date.now() - 30 * 86400000;
    db.history = db.history.filter(function (h) { return h && h.time > cutoff; });
    db.history.unshift({ time: Date.now(), itemId: item.id, name: item.name, action: idx >= 0 ? 'edit' : 'add' });
    db.history = db.history.slice(0, 200);
    saveDB(db);
  }
  function removeItem(id, toTrash) {
    var db = loadDB();
    var idx = -1;
    for (var i = 0; i < db.items.length; i++) { if (db.items[i].id === id) { idx = i; break; } }
    if (idx < 0) return;
    if (toTrash) { db.items[idx].trashed = true; }
    else { db.items.splice(idx, 1); }
    saveDB(db);
  }
  function restoreItem(id) {
    var db = loadDB();
    for (var i = 0; i < db.items.length; i++) { if (db.items[i].id === id) { db.items[i].trashed = false; break; } }
    saveDB(db);
  }

  /* ---------------- 分类筛选 ---------------- */
  function filterItems() {
    var list = getItems().filter(function (it) { return !it.trashed; });
    var cat = state.category;
    if (cat === 'trash') {
      return getItems().filter(function (it) { return !!it.trashed; });
    }
    if (cat === 'best') {
      return list.filter(function (it) { var d = daysUntil(it.expiry); return d != null && d > 7; });
    }
    if (cat === 'soon') {
      return list.filter(function (it) { var d = daysUntil(it.expiry); return d != null && d >= 0 && d <= 7; });
    }
    if (cat === 'expired') {
      return list.filter(function (it) { var d = daysUntil(it.expiry); return d != null && d < 0; });
    }
    if (cat === 'opened') { return list.filter(function (it) { return !!it.opened; }); }
    if (cat === 'history') { return list.slice().sort(function (a, b) { return (b.createdAt || 0) - (a.createdAt || 0); }); }
    if (cat === 'stock') { return list; }
    // 物品分类
    if (state.folders.indexOf(cat) >= 0) {
      return list.filter(function (it) { return it.folder === cat; });
    }
    return list;
  }
  function getAlerts() {
    var expired = [], soon = [];
    var deleted = state.alertDeletedIds || [];
    getItems().forEach(function (it) {
      if (it.trashed || deleted.indexOf(it.id) >= 0) return;
      var d = daysUntil(it.expiry);
      if (d == null) return;
      if (d < 0) expired.push(it);
      else if (d <= 7) soon.push(it);
    });
    return { expired: expired, soon: soon, all: expired.concat(soon) };
  }
  function saveDeletedAlerts() {
    try { localStorage.setItem(ALERT_KEY, JSON.stringify(state.alertDeletedIds || [])); } catch (e) {}
  }
  function alertBannerHTML() {
    if (state.view !== 'home' || state.category !== 'all' || state.multiSelect || state.homeQuery) return '';
    var alerts = getAlerts();
    if (!alerts.all.length) return '';
    var text = tr('有') + ' ' + alerts.expired.length + ' ' + tr('件物品已过期，请尽快处理');
    if (alerts.soon.length) text += ' · ' + tr('另有') + ' ' + alerts.soon.length + ' ' + tr('件临近过期');
    return '<div class="alert-banner" data-action="open-alerts">' +
      '<span class="alert-icon"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3 2 20h20z"/><path d="M12 9v5M12 17h.01"/></svg></span>' +
      '<div class="alert-copy"><b>' + tr('到期预警') + '</b><span>' + escapeHTML(text) + '</span></div>' +
      '<span class="alert-view">' + tr('查看') + '</span>' +
      '<span class="alert-arrow" aria-hidden="true">›</span>' +
    '</div>';
  }
  function alertDetailHTML() {
    var alerts = getAlerts();
    function row(it, exp) {
      var d = daysUntil(it.expiry);
      var label = d < 0 ? tr('已过期 ') + Math.abs(d) + tr(' 天') : (d === 0 ? tr('今天到期') : tr('剩 ') + d + tr(' 天'));
      return '<div class="alert-detail-row">' +
        '<span class="alert-detail-thumb">' + itemArtHTML(it) + '</span>' +
        '<div class="alert-detail-main"><div class="bold">' + escapeHTML(it.name) + '</div>' +
          '<div class="muted small">' + escapeHTML(formatDotDate(it.expiry)) + ' · ' + escapeHTML(label) + '</div></div>' +
        '<button class="alert-detail-del" data-action="delete-alert" data-id="' + escapeHTML(it.id) + '">' + tr('删除提醒') + '</button>' +
      '</div>';
    }
    var body = '';
    if (alerts.expired.length) body += '<div class="section-title">' + tr('已过期') + '</div>' +
      '<div class="alert-detail-card">' + alerts.expired.map(function (it) { return row(it, true); }).join('') + '</div>';
    if (alerts.soon.length) body += '<div class="section-title">' + tr('临近过期') + '</div>' +
      '<div class="alert-detail-card">' + alerts.soon.map(function (it) { return row(it, false); }).join('') + '</div>';
    var alertTip = tr('只删除提醒，不会删除物品；不点删除直接返回，提醒仍会保留在首页。')
      .replace('；', '；<br>').replace(/;\s*/, ';<br>');
    return '<div class="page alert-page">' +
      '<div class="alert-tip">' + alertTip + '</div>' +
      (body || '<div class="empty"><div class="empty-emoji">✅</div><div class="empty-text">' + tr('暂无到期提醒') + '</div></div>') +
      '<button class="alert-back" data-action="go-back">' + tr('返回首页') + '</button>' +
    '</div>';
  }
  function categoryLabel() {
    var all = MAIN_CATEGORIES.concat(state.folders.map(function (f) { return { key: f, label: f }; }));
    for (var i = 0; i < all.length; i++) { if (all[i].key === state.category) return all[i].label; }
    return '全部';
  }
  function isMainCategory(cat) {
    for (var i = 0; i < MAIN_CATEGORIES.length; i++) {
      if (MAIN_CATEGORIES[i].key === cat) return true;
    }
    return false;
  }

  /* ---------------- 顶部栏 ---------------- */
  function renderHeader() {
    var status = '';
    var header = $('#app-header');
    var embedded = state.view === 'home' || state.view === 'me' || state.view === 'sound' || state.view === 'auth';
    header.style.display = embedded ? 'none' : '';
    if (embedded) { header.innerHTML = status; return; }

    if (state.view === 'search') {
      header.innerHTML = status +
        '<div class="header-row link-header">' +
          '<span class="link-wave">' + navSVG('search') + '</span><div class="header-title">' + tr('分类') + '</div>' +
          '<div class="header-actions" style="margin-left:auto"><button class="icon-btn quick-bell" data-action="open-notifications" aria-label="' + tr('通知中心') + '"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M18 9a6 6 0 0 0-12 0c0 7-3 8-3 8h18s-3-1-3-8"/><path d="M10.5 20a2 2 0 0 0 3 0"/></svg></button></div>' +
        '</div>';
      return;
    }

    if (state.view === 'form') {
      header.innerHTML = status +
        '<div class="header-row form-header">' +
          '<button class="icon-btn form-cancel" data-action="cancel-form" aria-label="取消">✕</button>' +
          '<div class="header-title">' + tr(state.editingId ? '编辑物品' : '新增物品') + '</div>' +
          '<button class="form-save" data-action="save-form">' + tr(state.editingId ? '更新' : '保存') + '</button>' +
        '</div>' +
        '<div class="required-note">' + tr('* 为必填项，未标注的为选填项') + '</div>';
      return;
    }
    if (state.view === 'link') {
      header.innerHTML = status +
        '<div class="header-row link-header">' +
          '<span class="link-wave">' + navSVG('link') + '</span><div class="header-title">设备联动</div>' +
          '<div class="header-actions" style="margin-left:auto"><button class="icon-btn" data-action="add-device-hint" aria-label="添加设备">＋</button></div>' +
        '</div>';
      return;
    }

    var titles = {
      me: '我的', sound: '声音', soundSettings: state.soundScopeItem ? '自定义 · ' + state.soundScopeItem : '声音自定义', prefs: '显示偏好', categoryManage: '分类管理', categoryGroup: state.groupCategory || '分类',
      form: state.editingId ? '编辑物品' : '新增物品', itemDetail: '物品详情',
      tutorial: '新手教程', password: '修改密码', achievement: '成就等级', register: '注册',
      notifications: '通知中心', alerts: '到期提醒'
    };
    var title = titles[state.view] || '寻迹';
    var showBack = ['prefs', 'categoryManage', 'categoryGroup', 'itemDetail', 'tutorial', 'password', 'achievement', 'register', 'notifications', 'alerts', 'soundSettings'].indexOf(state.view) >= 0;
    var headerClass = state.view === 'me' ? 'header-row me-header' : 'header-row';
    header.innerHTML = status +
      '<div class="' + headerClass + '">' +
        (showBack
        ? '<button class="icon-btn header-back" data-action="go-back" aria-label="' + tr('返回') + '"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="m14 5-7 7 7 7"/></svg></button>'
        : '<span class="header-placeholder"></span>') +
        '<div class="header-title">' + escapeHTML(tr(title)) + '</div>' +
        (state.view === 'itemDetail' && state.currentId
          ? '<div class="header-actions" style="margin-left:auto"><button class="header-edit" data-action="edit-item" data-id="' + escapeHTML(state.currentId) + '">' + tr('编辑') + '</button></div>'
          : '') +
      '</div>';
  }
  function homeHeaderHTML() {
    if (state.multiSelect) {
      var n = state.selectedIds.length;
      return '<div class="ms-bar">' +
          '<button data-action="select-all">全选</button>' +
          '<div>已选择 ' + n + ' 项</div>' +
          (n ? '<button class="danger" data-action="delete-selected">删除</button>' : '<button class="danger" data-action="exit-multiselect">完成</button>') +
        '</div>' +
        '<div class="ms-sub"><span>已选择 ' + n + ' 项</span><button data-action="exit-multiselect">退出多选</button></div>';
    }
    var filtered = state.category !== 'all' || state.categoryAllFromQuick;
    return '<div class="header-row home-header">' +
      (filtered
        ? '<button class="icon-btn back-home" data-action="' + (state.categoryFrom === 'categoryManage' || state.categoryFrom === 'quick' || state.categoryFrom === 'stock' ? 'go-back' : 'back-to-all') + '" aria-label="返回" title="返回"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="m14 5-7 7 7 7"/></svg></button>'
        : '<span class="header-placeholder"></span>') +
      '<div class="home-title">' + escapeHTML(filtered ? categoryLabel() : '寻迹') + '</div>' +
      '<div class="header-actions"></div>' +
    '</div>';
  }

  /* ---------------- 底部导航 ---------------- */
  function navSVG(key) {
    var m = {
      home: '<path d="M4 10 12 3.5 20 10v9h-5.5v-5.5h-5V19H4z"/>',
      search: '<rect x="4" y="4" width="7" height="7" rx="1.6"/><rect x="13" y="4" width="7" height="7" rx="1.6"/><rect x="4" y="13" width="7" height="7" rx="1.6"/><rect x="13" y="13" width="7" height="7" rx="1.6"/>',
      link: '<circle cx="12" cy="12" r="2"/><path d="M8.5 8.5a5 5 0 0 0 0 7M15.5 8.5a5 5 0 0 1 0 7M5.5 5.5a9 9 0 0 0 0 13M18.5 5.5a9 9 0 0 1 0 13"/>',
      sound: '<path d="M11 5 6 9H3v6h3l5 4z"/><path d="M15 9a4 4 0 0 1 0 6M18 6a8 8 0 0 1 0 12"/>',
      me: '<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.6 1.6 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.6 1.6 0 0 0-2.7 1.1V21a2 2 0 1 1-4 0v-.1A1.6 1.6 0 0 0 7.5 19.4l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1A1.6 1.6 0 0 0 3.6 14H3a2 2 0 1 1 0-4h.1A1.6 1.6 0 0 0 4.6 7.5l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1A1.6 1.6 0 0 0 10 4.6V4a2 2 0 1 1 4 0v.1a1.6 1.6 0 0 0 2.5 1.5l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1A1.6 1.6 0 0 0 20.4 10H21a2 2 0 1 1 0 4h-.1a1.6 1.6 0 0 0-1.5 1z"/>'
    };
    var sw = key === 'home' ? '2' : '1.9';
    return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="' + sw + '" stroke-linecap="round" stroke-linejoin="round">' + (m[key] || '') + '</svg>';
  }
  function activeNavKey() {
    if (state.view === 'search' || state.view === 'home' || state.view === 'categoryManage' ||
        state.view === 'categoryGroup' || state.view === 'itemDetail' || state.view === 'alerts') return 'link';
    if (['prefs', 'tutorial', 'password', 'achievement', 'register', 'notifications'].indexOf(state.view) >= 0) return 'me';
    if (state.view === 'soundSettings') return 'sound';
    return state.view;
  }
  function renderNav() {
    if (state.view === 'form' || state.view === 'auth') { $('#bottom-nav').innerHTML = ''; return; }
    var tabs = [
      { key: 'link', label: '设备' },
      { key: 'sound', label: '声音' },
      { key: 'me', label: '设置' }
    ];
    $('#bottom-nav').innerHTML = tabs.map(function (t) {
      var active = activeNavKey() === t.key ? ' active' : '';
      return '<button class="nav-item' + active + '" data-action="nav" data-view="' + t.key + '">' + navSVG(t.key) + '<span class="nav-label">' + tr(t.label) + '</span></button>';
    }).join('');
  }

  /* ---------------- 首页 ---------------- */
  var SORT_LABELS = {
    name: '名称 A-Z', stock: '剩余库存', production: '最近生产', expiry: '最近过期',
    soon: '最近临期', created: '最近添加', updated: '最近更新'
  };
  function sortItems(list) {
    var key = state.sortRule;
    return list.slice().sort(function (a, b) {
      if (key === 'stock') return (Number(b.quantity) || 1) - (Number(a.quantity) || 1);
      if (key === 'production') return String(b.production || '').localeCompare(String(a.production || ''));
      if (key === 'expiry') return String(a.expiry || '9999').localeCompare(String(b.expiry || '9999'));
      if (key === 'soon') {
        var da = daysUntil(a.expiry), db = daysUntil(b.expiry);
        return (da == null ? 9999 : da) - (db == null ? 9999 : db);
      }
      if (key === 'created') return (Number(b.createdAt) || 0) - (Number(a.createdAt) || 0);
      if (key === 'updated') return (Number(b.updatedAt) || Number(b.createdAt) || 0) - (Number(a.updatedAt) || Number(a.createdAt) || 0);
      return String(a.name || '').localeCompare(String(b.name || ''), 'zh-CN');
    });
  }
  var ITEM_ARTS = {
    egg: '<ellipse cx="19" cy="28" rx="9" ry="11"/><ellipse cx="29" cy="28" rx="9" ry="11"/>',
    milk: '<path d="M15 14h18v25H15z"/><path d="M15 14l9-7 9 7"/><rect x="19" y="25" width="10" height="5" rx="1"/>',
    pill: '<path d="M18 16h12v4H18z"/><path d="M19 20v17a4 4 0 0 0 4 4h2a4 4 0 0 0 4-4V20"/><path d="M20 26h8"/>',
    bottle: '<path d="M20 9h8v6l4 5v19H16V20l4-5z"/><path d="M18 27h12"/>',
    jar: '<path d="M17 18h14v21H17z"/><path d="M19 14h10v4H19z"/><path d="M20 27h8"/>',
    bag: '<path d="M13 19h22l-2 21H15z"/><path d="M18 19c0-6 2-9 6-9s6 3 6 9"/>',
    box: '<path d="M10 17 24 10l14 7v18l-14 7-14-7z"/><path d="M10 17l14 7 14-7M24 24v18"/>'
  };
  function itemArtKey(it) {
    var name = String(it.name || '');
    if (it.art && ITEM_ARTS[it.art]) return it.art;
    if (/蛋/.test(name)) return 'egg';
    if (/奶|乳/.test(name)) return 'milk';
    if (/药|维生素|胶囊|片/.test(name)) return 'pill';
    if (/防晒|霜|护肤|化妆|面膜/.test(name)) return 'jar';
    if (/面包|零食|食品/.test(name)) return 'bag';
    return 'box';
  }
  function itemArtHTML(it) {
    return '<svg class="item-art" viewBox="0 0 48 48" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">' +
      (ITEM_ARTS[itemArtKey(it)] || ITEM_ARTS.box) + '</svg>';
  }
  function itemCardHTML(it) {
    var selected = state.multiSelect && state.selectedIds.indexOf(it.id) >= 0;
    var circle = state.multiSelect
      ? '<span class="pick-circle' + (selected ? ' on' : '') + '" data-action="toggle-select" data-id="' + it.id + '"></span>' : '';
    var thumb = it.image
      ? '<div class="item-thumb"><img src="' + escapeHTML(it.image) + '" alt=""></div>'
      : '<div class="item-thumb art-thumb">' + itemArtHTML(it) + '</div>';
    var stock = '<span class="stock-chip">' + tr('库存') + ' ' + (Number(it.quantity) || 1) + ' ' + escapeHTML(tr(it.unit || '件')) + '</span>';
    var locationTag = it.location ? '<span class="tag-blue">' + tr('位置') + ' ' + escapeHTML(it.location) + '</span>' : '';
    var days = daysUntil(it.expiry);
    var expiredTag = days != null && days < 0
      ? '<span class="item-expired-inline">' + tr('已过期') + '</span>' : '';
    var restockTag = Number(it.restockQty) > 0
      ? '<span class="tag-restock">' + tr('补货') + ' +' + Number(it.restockQty) + '</span>' : '';
    var tagList = ['<span class="tag-yellow">' + escapeHTML(it.folder || '未分类') + '</span>', stock];
    if (expiredTag) tagList.push(expiredTag);
    else if (restockTag) tagList.push(restockTag);
    else if (locationTag) tagList.push(locationTag);
    var tags = tagList.slice(0, 3).join('');
    var time = timeAgo(it.updatedAt || it.createdAt);
    var side = time ? '<div class="item-side"><div class="item-time">' + escapeHTML(time) + '</div></div>' : '';
    return '<div class="item-card' + (selected ? ' selected' : '') + (state.compact ? ' compact' : '') + '" data-action="' + (state.multiSelect ? 'toggle-select' : 'open-item') + '" data-id="' + it.id + '">' +
      circle + thumb +
      '<div class="item-main"><div class="item-name">' + escapeHTML(it.name) + '</div>' +
        '<div class="item-tags">' + tags + '</div>' +
        '<div class="item-expiry">' + tr('过期日期') + ' ' + escapeHTML(formatDotDate(it.expiry)) + '</div>' +
      '</div>' +
      side +
    '</div>';
  }
  function searchItemsByQuery(q) {
    var kw = String(q || '').trim().toLowerCase();
    if (!kw) return [];
    return getItems().filter(function (it) {
      if (it.trashed) return false;
      var text = [it.name, it.folder, it.unit, it.location, it.note].join(' ').toLowerCase();
      return text.indexOf(kw) >= 0;
    });
  }
  function homeHTML() {
    var q = state.homeQuery.trim();
    var list = q ? searchItemsByQuery(q) : filterItems();
    var body;
    if (state.category === 'stock') {
      var groups = {};
      list.forEach(function (it) { var k = it.folder || '未分类'; groups[k] = (groups[k] || 0) + (Number(it.quantity) || 1); });
      body = Object.keys(groups).map(function (k) {
        return '<div class="link-row stock-folder-row" data-action="open-stock-folder" data-cat="' + escapeHTML(k) + '">' +
          '<span class="bold">' + escapeHTML(k) + '</span>' +
          '<span class="muted small">' + groups[k] + ' 件</span><span class="me-arrow">›</span></div>';
      }).join('') || '<div class="empty"><div class="empty-emoji">📦</div><div class="empty-text">暂无库存</div></div>';
      body = '<div class="link-card" style="margin-top:4px">' + body + '</div>';
    } else if (state.category === 'history') {
      var hist = loadDB().history || [];
      body = hist.length ? '<div class="link-card" style="margin-top:4px">' + hist.slice(0, 30).map(function (h) {
        return '<div class="link-row"><span>' + escapeHTML(h.name || '物品') + '</span><span class="muted small">' + (h.action === 'edit' ? '编辑' : '添加') + ' · ' + timeAgo(h.time) + '</span></div>';
      }).join('') + '</div>' : '<div class="empty"><div class="empty-emoji">📊</div><div class="empty-text">暂无活动记录</div></div>';
    } else {
      var sorted = sortItems(list);
      body = sorted.length
        ? '<div class="item-list">' + sorted.map(itemCardHTML).join('') + '</div>'
        : '<div class="empty"><div class="empty-emoji">🗂️</div><div class="empty-text">这里还没有物品</div></div>';
    }
    if (state.multiSelect) return '<div class="page home-page multi-page">' + homeHeaderHTML() + body + '</div>';
    if (state.compact && !q) body = '<div class="folded-space"></div>';
    var searchBar = '<div class="home-search-bar' + (state.homeFocused ? ' focused' : '') + '">' +
      '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><circle cx="11" cy="11" r="6.5"/><path d="m16 16 4 4"/></svg>' +
      '<input id="home-search-input" type="search" autocomplete="off" placeholder="' + tr('搜索') + '" value="' + escapeHTML(state.homeQuery) + '">' +
      (q ? '<button class="home-search-clear" data-action="clear-home-search" aria-label="' + tr('清除') + '">✕</button>' : '') +
      (state.homeFocused ? '<button class="home-search-voice" data-action="voice-search" aria-label="' + tr('语音搜索') + '">🎤</button>' : '') +
    '</div>';
    var resultHint = q ? '<div class="home-result-hint">' + tr('找到') + ' ' + list.length + ' ' + tr('件物品') +
      '<button data-action="clear-home-search">' + tr('清除搜索') + '</button></div>' : '';
    return '<div class="page home-page">' +
      homeHeaderHTML() +
      searchBar +
      '<div class="sort-row">' +
        '<button class="sort-trigger" data-action="open-sort-sheet">' +
          '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"><path d="M4 7h13M4 12h9M4 17h5"/><path d="m17 14 3 3 3-3"/></svg>' +
          '<span>' + SORT_LABELS[state.sortRule] + '</span>' +
        '</button>' +
        '<div class="sort-actions">' +
          '<button class="icon-btn" data-action="enter-multiselect" aria-label="多选" title="多选"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"><rect x="4" y="5" width="16" height="14" rx="2"/><path d="m8 12 3 3 5-6"/></svg></button>' +
          '<button class="icon-btn collapse-btn' + (state.compact ? ' folded' : '') + '" data-action="toggle-compact" aria-label="' + (state.compact ? tr('展开') : tr('一键收起')) + '" title="' + (state.compact ? tr('展开') : tr('一键收起')) + '"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="m6 9 6 6 6-6"/></svg></button>' +
        '</div>' +
      '</div>' + resultHint + alertBannerHTML() + body + '</div>';
  }

  /* ---------------- 侧边栏 ---------------- */
  function sidebarHTML() {
    var items = getItems();
    function count(fn) { return items.filter(function (it) { return !it.trashed && fn(it); }).length; }
    var counts = {
      all: items.filter(function (it) { return !it.trashed; }).length,
      best: count(function (it) { var d = daysUntil(it.expiry); return d != null && d > 7; }),
      soon: count(function (it) { var d = daysUntil(it.expiry); return d != null && d >= 0 && d <= 7; }),
      expired: count(function (it) { var d = daysUntil(it.expiry); return d != null && d < 0; }),
      opened: count(function (it) { return !!it.opened; }),
      trash: items.filter(function (it) { return !!it.trashed; }).length
    };
    function sideItem(c) {
      var cnt = counts[c.key];
      return '<div class="side-item' + (state.category === c.key ? ' active' : '') + '" data-action="set-category" data-cat="' + escapeHTML(c.key) + '">' +
        categoryIconHTML(c) + '<span>' + escapeHTML(c.label) + '</span>' +
        (cnt != null ? '<span class="side-count">' + cnt + '</span>' : '') + '</div>';
    }
    return '<div class="side-mask' + (state.sidebarOpen ? ' show' : '') + '" data-action="close-sidebar"></div>' +
      '<aside class="sidebar' + (state.sidebarOpen ? ' show' : '') + '">' +
        '<div class="sidebar-head">' +
          '<div class="sidebar-title-row"><div><div class="sidebar-title">寻迹</div></div>' +
            '<span class="sidebar-icons" data-action="notification-hint" title="通知"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="M18 9a6 6 0 0 0-12 0c0 7-3 8-3 8h18s-3-1-3-8"/><path d="M10.5 20a2 2 0 0 0 3 0"/></svg></span>' +
          '</div>' +
        '</div>' +
        '<div class="sidebar-body">' +
          '<div class="side-group">' + MAIN_CATEGORIES.map(sideItem).join('') + '</div>' +
          '<div class="side-group"><div class="side-item" data-action="manage-categories">' + categoryIconHTML({ key: 'categories', color: '#2a9d8f' }) + '<span>物品分类</span><span class="side-arrow">›</span></div></div>' +
        '</div>' +
      '</aside>';
  }

  /* ---------------- 表单页 ---------------- */
  function formHTML() {
    var d = state.formDraft || {};
    var images = d.images || (d.image ? [d.image] : []);
    var photoHTML = images.map(function (src, i) {
      return '<div class="photo-thumb" data-action="view-photo" data-src="' + escapeHTML(src) + '"><img src="' + escapeHTML(src) + '" alt=""><span class="photo-del" data-action="remove-photo" data-index="' + i + '">✕</span></div>';
    }).join('') + '<div class="photo-upload" data-action="pick-image"><span>＋</span><span>拍照/选图</span></div>';
    function dateCell(field, label) {
      var v = d[field];
      return '<div class="dual-col"><div class="form-label">' + label + '</div>' +
        '<span class="form-value' + (v ? '' : ' placeholder') + '" data-action="pick-date" data-field="' + field + '">' +
        (v ? escapeHTML(formatDate(v)) : '请选择日期') + '</span></div>';
    }
    function inlineOrSelect(id, action, value, placeholder) {
      return '<input class="form-input select-input" id="' + id + '" value="' + escapeHTML(value || '') + '" placeholder="' + escapeHTML(placeholder) + '">' +
        '<span class="select-hint" data-action="' + action + '">›</span>';
    }
    var folderCell = d.categoryCustom
      ? inlineOrSelect('f-folder-inline', 'pick-category', d.folder, '输入分类名称')
      : '<span class="form-value" data-action="pick-category">' + escapeHTML(d.folder || '食品') + ' ›</span>';
    var unitCell = d.unitCustom
      ? inlineOrSelect('f-unit-inline', 'pick-unit', d.unit, '输入单位')
      : '<span class="form-value" data-action="pick-unit">' + escapeHTML(d.unit || '件') + ' ›</span>';
    var reminderCell = d.reminderCustom
      ? inlineOrSelect('f-reminder-inline', 'pick-reminder', d.reminder, '天数')
      : '<span class="form-value" data-action="pick-reminder">' + (d.reminder != null ? d.reminder + ' 天前' : '7 天前') + ' ›</span>';
    var originalQty = Number(d._originalQuantity) || 0;
    var currentQty = Number(d.quantity) || 1;
    var restockRow = '';
    if (state.editingId && originalQty && currentQty > originalQty) {
      restockRow = '<div class="form-row restock-row"><label><input type="checkbox" id="f-restock-tag"' +
        (d.restockTag ? ' checked' : '') + '> ' + tr('显示补货数量标签') + '</label></div>';
    }
    return '<div class="page form-page compact-form' + (state.editingId ? ' edit-form' : '') + '">' +
      '<div class="form-group">' +
        '<div class="form-row"><div class="form-label">物品名称 *</div><input class="form-input" id="f-name" placeholder="请输入名称" value="' + escapeHTML(d.name || '') + '"></div>' +
        '<div class="form-row"><div class="form-label">图片</div><div class="photo-grid">' + photoHTML + '</div></div>' +
        '<div class="form-row triple-row">' +
          '<div class="triple-col cat-col"><div class="form-label">分类</div>' + folderCell + '</div>' +
          '<div class="triple-col qty-col"><div class="form-label">数量</div><div class="qty-stepper"><button data-action="qty-minus">−</button><span>' + (Number(d.quantity) || 1) + '</span><button data-action="qty-plus">＋</button></div></div>' +
          '<div class="triple-col unit-col"><div class="form-label">单位</div>' + unitCell + '</div>' +
        '</div>' +
        restockRow +
        '<div class="form-row dual-row">' + dateCell('production', '生产日期') + dateCell('expiry', '保质期至') + '</div>' +
        '<div class="form-row"><div class="form-label">过期提醒</div>' + reminderCell + '</div>' +
      '</div>' +
      '<div class="more-block">' +
        '<div class="form-row"><div class="form-label">存放位置</div><input class="form-input" id="f-location" placeholder="例如：冰箱第二层" value="' + escapeHTML(d.location || '') + '"></div>' +
        '<div class="location-presets">' + LOCATION_PRESETS.map(function (p) {
          var active = d.location === p ? ' active' : '';
          return '<button class="' + active + '" data-action="set-location" data-value="' + escapeHTML(p) + '">' + escapeHTML(p) + '</button>';
        }).join('') + '</div>' +
        '<div class="form-row"><div class="form-label">备注</div><input class="form-input" id="f-note" placeholder="补充说明（选填）" value="' + escapeHTML(d.note || '') + '"></div>' +
      '</div>' +
      '<input type="file" id="f-image-file" accept="image/*" multiple style="display:none">' +
    '</div>';
  }

  /* ---------------- 通用渲染入口 ---------------- */
  function render() {
    applyTheme();
    renderHeader();
    renderNav();
    var view = $('#app-view');
    destroyLeafletMap('small');
    if (state.view === 'auth') view.innerHTML = authHTML();
    else if (state.view === 'home') view.innerHTML = homeHTML();
    else if (state.view === 'search') view.innerHTML = searchHTML();
    else if (state.view === 'alerts') view.innerHTML = alertDetailHTML();
    else if (state.view === 'notifications') view.innerHTML = notificationHTML();
    else if (state.view === 'link') view.innerHTML = linkHTML();
    else if (state.view === 'sound') view.innerHTML = soundHTML();
    else if (state.view === 'soundSettings') view.innerHTML = soundSettingsPageHTML();
    else if (state.view === 'me') view.innerHTML = meHTML();
    else if (state.view === 'form') view.innerHTML = formHTML();
    else if (state.view === 'prefs') view.innerHTML = prefsHTML();
    else if (state.view === 'categoryManage') view.innerHTML = categoryManageHTML();
    else if (state.view === 'categoryGroup') view.innerHTML = categoryGroupHTML();
    else if (state.view === 'itemDetail') view.innerHTML = itemDetailHTML();
    else if (state.view === 'tutorial') view.innerHTML = tutorialHTML();
    else if (state.view === 'password') view.innerHTML = passwordHTML();
    else if (state.view === 'achievement') view.innerHTML = achievementHTML();
    else if (state.view === 'register') view.innerHTML = registerHTML();
    renderSheet();
    renderSidebar();
    renderOverlay();
    ['#app-header', '#app-view', '#bottom-nav', '#sheet-root', '#overlay-root'].forEach(function (sel) {
      var node = $(sel);
      applyI18n(node);
      fixRenderedText(node);
    });
    var mapOverlayNow = !!state.overlay && ['mapFull', 'navPlan', 'navFull'].indexOf(state.overlay.type) >= 0;
    if (state.view === 'link' && !mapOverlayNow) syncLeafletMap('leaflet-map');
    if (state.view === 'link' && state.deviceBind && state.deviceVerified && !state.locatorAutoTried && !state.locatorFix && !state.locatorLoading) {
      state.locatorAutoTried = true;
      setTimeout(refreshLocator, 0);
    }
    if (state.view === 'link' && state.deviceBind && state.deviceVerified && !state.myPos &&
        !state.locatingMe && !state.myGeoAutoTried) {
      state.myGeoAutoTried = true;
      setTimeout(function () { showMyDistance(true); }, 0);
    }
  }
  function sortSheetHTML() {
    var opts = [
      ['name', '名称 A-Z'], ['stock', '剩余库存'], ['production', '最近生产'], ['expiry', '最近过期'],
      ['soon', '最近临期'], ['created', '最近添加'], ['updated', '最近更新']
    ];
    var rows = opts.map(function (o) {
      var active = state.sortRule === o[0];
      return '<div class="sheet-row sort-row-item' + (active ? ' active' : '') + '" data-action="set-sort" data-key="' + o[0] + '">' +
        '<span class="row-main">' + o[1] + '</span>' + (active ? '<span class="row-check">↓</span>' : '') + '</div>';
    }).join('');
    return '<div class="sheet-mask show" data-action="close-sheet"></div>' +
      '<div class="sheet show sort-sheet"><div class="sheet-handle"></div>' +
        '<div class="sheet-head"><h2>排序规则</h2><button class="sheet-close" data-action="close-sheet">✕</button></div>' +
        '<div class="sheet-list">' + rows + '</div>' +
      '</div>';
  }
  function renderSheet() {
    var root = $('#sheet-root');
    if (document.body) document.body.classList.toggle('sheet-open', !!state.sheet);
    if (!root) return;
    if (state.sheet === 'sort') root.innerHTML = sortSheetHTML();
    else if (state.sheet === 'soundSettings') root.innerHTML = soundSettingsSheetHTML();
    else if (state.sheet === 'device') root.innerHTML = deviceSheetHTML();
    else root.innerHTML = '';
    applyI18n(root);
  }
  function renderSidebar() {
    var old = document.querySelector('.sidebar-wrap'); if (old) old.remove();
    var mask = document.querySelector('.side-mask'); if (mask) mask.remove();
    var sb = document.querySelector('.sidebar'); if (sb) sb.remove();
    state.sidebarOpen = false;
  }

  /* ---------------- 分类导航页（原搜索页） ---------------- */
  function searchHTML() {
    var items = getItems();
    function count(fn) { return items.filter(function (it) { return !it.trashed && fn(it); }).length; }
    var counts = {
      all: items.filter(function (it) { return !it.trashed; }).length,
      best: count(function (it) { var d = daysUntil(it.expiry); return d != null && d > 7; }),
      soon: count(function (it) { var d = daysUntil(it.expiry); return d != null && d >= 0 && d <= 7; }),
      expired: count(function (it) { var d = daysUntil(it.expiry); return d != null && d < 0; }),
      opened: count(function (it) { return !!it.opened; }),
      stock: items.filter(function (it) { return !it.trashed; }).length,
      trash: items.filter(function (it) { return !!it.trashed; }).length
    };
    function tile(iconHTML, label, cnt, action, cat) {
      return '<button class="quick-tile" data-action="' + action + '"' + (cat ? ' data-cat="' + escapeHTML(cat) + '"' : '') + '>' +
        '<span class="quick-icon">' + iconHTML +
          (cnt != null ? '<span class="quick-count">' + cnt + '</span>' : '') + '</span>' +
        '<span class="quick-name">' + escapeHTML(label) + '</span></button>';
    }
    var tiles = MAIN_CATEGORIES.map(function (c) {
      return tile(categorySVGHTML(c, 'quick-emoji'), c.label, counts[c.key], 'quick-category', c.key);
    }).join('') + tile(categorySVGHTML({ key: 'categories', color: '#2a9d8f' }, 'quick-emoji'), '物品分类', null, 'manage-categories', '');
    return '<div class="page quick-page">' +
      '<div class="quick-grid">' + tiles + '</div>' +
      '<div class="quick-foot">' + tr('按状态快速查看物品') + '</div>' +
    '</div>';
  }

  /* ---------------- 通知中心 ---------------- */
  var NOTIF_TABS = [
    { key: 'all', label: '全部' },
    { key: 'expired', label: '过期' },
    { key: 'soon', label: '临近过期' },
    { key: 'stock', label: '库存' },
    { key: 'system', label: '系统' },
    { key: 'other', label: '其他' }
  ];
  function buildNotifications() {
    var list = [];
    function push(n) { list.push(n); }
    getItems().forEach(function (it) {
      if (it.trashed) return;
      var d = daysUntil(it.expiry);
      var ts = Number(it.updatedAt || it.createdAt || Date.now());
      if (d != null && d < 0) push({ type: 'expired', icon: '🔴', kind: 'expired', name: it.name, n: Math.abs(d), time: ts, it: it });
      else if (d === 0) push({ type: 'soon', icon: '🔴', kind: 'today', name: it.name, n: 0, time: ts, it: it });
      else if (d > 0 && d <= 7) push({ type: 'soon', icon: '🟠', kind: 'soon', name: it.name, n: d, time: ts, it: it });
      var qty = Number(it.quantity) || 1;
      if (qty <= 2) push({ type: 'stock', icon: '🔵', kind: 'stock', name: it.name, n: qty, unit: it.unit || '件', time: ts, it: it });
    });
    push({ type: 'system', icon: '🔔', kind: 'system', time: Date.now() - 86400000 });
    return list.sort(function (a, b) { return b.time - a.time; });
  }
  function notifText(n) {
    var name = escapeHTML(tr(n.name || ''));
    if (n.kind === 'expired') return name + ' ' + tr('已过期') + ' ' + n.n + ' ' + tr('天');
    if (n.kind === 'today') return name + ' ' + tr('今天到期');
    if (n.kind === 'soon') return name + ' ' + tr('距离过期还有') + ' ' + n.n + ' ' + tr('天');
    if (n.kind === 'stock') return name + ' ' + tr('库存不足，仅剩') + ' ' + n.n + ' ' + escapeHTML(tr(n.unit));
    return tr('欢迎使用寻迹，所有数据仅保存在本机');
  }
  function notifGroup(ts) {
    var d = new Date(Number(ts));
    var now = new Date(); now.setHours(0, 0, 0, 0);
    var t = new Date(d); t.setHours(0, 0, 0, 0);
    var diff = Math.round((now - t) / 86400000);
    if (diff === 0) return tr('今天');
    if (diff === 1) return tr('昨天');
    return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate());
  }
  function notificationHTML() {
    return '<div class="page notif-page">' +
      '<div class="notif-simple"><div class="notif-simple-icon">📍</div>' +
        '<div class="notif-simple-title">' + tr('定位移动提醒') + '</div>' +
        '<div class="notif-simple-text">' + tr('物品定位更新移动了的话，会收到提醒。') + '</div>' +
      '</div>' +
    '</div>';
  }

  /* ---------------- 我的（旧版样式） ---------------- */
  function labelOf(list, value) {
    var found = list.filter(function (o) { return o.value === value; })[0];
    return found ? found.label : (list[0] ? list[0].label : '');
  }
  function meHTML() {
    var p = state.pref;
    var s = p.meSettings || { elder: false, notification: true, sound: true, security: true };
    function optionRow(action, icon, title, sub, extra) {
      return '<div class="me-row" data-action="' + action + '"' + (extra || '') + '>' +
        '<span class="me-icon">' + icon + '</span><div class="me-row-main"><div class="me-row-title">' + title + '</div><div class="me-row-sub">' + escapeHTML(sub) + '</div></div><span class="me-arrow">›</span></div>';
    }
    function toggle(key, icon, title, sub) {
      return '<div class="me-row"><span class="me-icon">' + icon + '</span><div class="me-row-main"><div class="me-row-title">' + title + '</div><div class="me-row-sub">' + sub + '</div></div>' +
        '<span class="switch' + (s[key] ? ' on' : '') + '" data-action="toggle-me-setting" data-key="' + key + '"></span></div>';
    }
    function meCard(title, key, rows) {
      var c = !!state.meCollapsed[key];
      return '<div class="me-card"><div class="me-card-title" data-action="toggle-me-card" data-card="' + key + '">' +
        '<span>' + title + '</span><span class="me-collapse">' + (c ? '⌄' : '⌃') + '</span></div>' + (c ? '' : rows) + '</div>';
    }
    var count = getItems().filter(function (it) { return !it.trashed; }).length;
    return '<div class="page me-page">' +
      meCard('界面设置', 'ui',
        optionRow('pref-list', '▦', '字体大小', labelOf(FONT_SIZE_OPTIONS, p.fontSize), ' data-key="fontSize" data-title="字体大小"') +
        optionRow('pref-list', '✏️', '字体粗细', labelOf(FONT_WEIGHT_OPTIONS, p.fontWeight), ' data-key="fontWeight" data-title="字体粗细"') +
        optionRow('pref-list', '✨', '界面颜色', labelOf(THEME_OPTIONS, p.theme), ' data-key="theme" data-title="界面颜色"') +
        optionRow('pref-list', '🌐', '语言', labelOf(LANG_OPTIONS, p.language), ' data-key="language" data-title="语言"')) +
      meCard('功能设置', 'features',
        optionRow('go-notifications', '📬', '通知中心', '查看过期与系统消息') +
        toggle('security', '🛡️', '账号安全', '登录验证与密码保护') +
        optionRow('go-password', '🔒', '修改密码', '更新登录密码') +
        optionRow('go-tutorial', '📖', '使用指南', '按当前版本整理')) +
      '<div class="me-card me-version" data-action="show-version"><span class="me-icon">📄</span><div class="me-row-main"><div class="me-row-title">版本与更新</div><div class="me-row-sub">查看历史更新内容</div></div><span class="me-badge">v' + APP_VERSION + '</span><span class="me-arrow">›</span></div>' +
      '<div class="me-foot">注册于 2026-11-19 · 已收纳 ' + count + ' 件物品</div>' +
      '<button class="me-logout" data-action="logout">' + tr('退出登录') + '</button>' +
      '<input type="file" id="profile-image-file" accept="image/*" style="display:none">' +
    '</div>';
  }

  /* ---------------- 新手教程 ---------------- */
  function tutorialSteps() {
    return [
      { view: 'link', target: '.bottom-nav [data-view="link"] .nav-label', title: '欢迎使用寻迹', body: '底部只有设备 / 声音 / 设置三个入口。先停在设备页，学会看定位。' },
      { view: 'link', target: '.link-map-full', title: '地图与双定位', body: '进入设备页就显示地图。手机气泡是您的 GPS 位置，小猫气泡是设备位置；距离不为 0 米时按各自坐标显示，距离 0 米时只显示一个圆点。' },
      { view: 'link', target: '.map-layer-switch', title: '地图与卫星', body: '右上角切换地图 / 卫星底图；点“选择地图”可切换高德或腾讯地图。' },
      { view: 'link', target: '.map-actions', title: '刷新与导航', body: '刷新位置会更新手机 GPS；物品导航会按当前地图打开到设备位置。' },
      { view: 'link', target: '.device-drawer-handle', title: '设备面板', body: '从底部设备上拉，可绑定或修改绑定，查看电量、在线状态和定位时间。' },
      { view: 'sound', target: '.sound-page .sound-card', title: '呼唤物品', body: '输入物品名并保存，再用点击呼唤或语音呼唤让它发声；也可以直接问“手机在哪里”。' },
      { view: 'sound', target: '.sound-btn-row.three [data-action="open-sound-settings"]', title: '逐物品自定义', body: '已保存物品每行都有自定义，可单独设置唤醒词、回复、音色、欢迎语音、退出语音和识别语言。' },
      { view: 'me', target: '[data-action="go-tutorial"]', title: '设置与指南', body: '设置里可调整字体、颜色、语言与通知中心，随时重新打开本使用指南。' },
      { view: 'link', target: '.bottom-nav', title: '开始使用', body: '准备就绪。以后从设备页看定位、从声音页呼唤物品、从设置页改偏好。' }
    ];
  }
  function guideArt(key) {
    var frame = '<rect x="46" y="4" width="68" height="112" rx="10" class="g-frame"/>';
    var nav = '<path d="M56 108h48" class="g-line"/><circle cx="62" cy="108" r="2" class="g-accent"/><circle cx="80" cy="108" r="2" class="g-line"/><circle cx="98" cy="108" r="2" class="g-line"/>';
    var art = {
      home: frame + '<rect x="53" y="12" width="54" height="10" rx="3" class="g-soft"/><path d="M58 30h40M58 42h40M58 54h40M58 66h40" class="g-line"/><circle cx="97" cy="24" r="6" class="g-accent"/><path d="m101 28 4 4" class="g-accent"/>' + nav,
      search: frame + '<rect x="53" y="12" width="54" height="12" rx="6" class="g-soft"/><circle cx="62" cy="18" r="3" class="g-line"/><path d="M58 34h42M58 46h34" class="g-line"/><path d="M64 58a10 10 0 1 0 14 14" class="g-accent"/><path d="m77 71 8 8" class="g-accent"/>' + nav,
      add: frame + '<path d="M53 14h54" class="g-line"/><path d="M53 30h54M53 44h54M53 58h54" class="g-line"/><circle cx="80" cy="76" r="9" class="g-accent"/><path d="M80 71v10M75 76h10" class="g-white"/>' + nav,
      link: frame + '<path d="M55 18h50v38H55z" class="g-soft"/><circle cx="80" cy="36" r="5" class="g-accent"/><path d="M80 43v8" class="g-accent"/><path d="M60 66h40M60 76h30" class="g-line"/><circle cx="98" cy="88" r="6" class="g-accent"/>' + nav,
      me: frame + '<circle cx="80" cy="22" r="8" class="g-accent"/><path d="M58 40h44M58 52h44M58 64h44M58 76h44" class="g-line"/><rect x="94" y="70" width="10" height="6" rx="3" class="g-accent"/>' + nav,
      sidebar: frame + '<path d="M46 10h32v94H46z" class="g-soft"/><path d="M54 24h20M54 38h20M54 52h20M54 66h20M54 80h20" class="g-line"/><rect x="56" y="46" width="16" height="8" rx="3" class="g-accent"/><path d="M84 28h26M84 42h20M84 56h26" class="g-line"/>' + nav,
      achievement: frame + '<circle cx="62" cy="26" r="6" class="g-accent"/><circle cx="80" cy="26" r="6" class="g-accent"/><circle cx="98" cy="26" r="6" class="g-accent"/><path d="M54 40h52" class="g-line"/><rect x="56" y="52" width="17" height="17" rx="4" class="g-soft"/><rect x="76" y="52" width="17" height="17" rx="4" class="g-accent"/><rect x="96" y="52" width="12" height="17" rx="4" class="g-soft"/>' + nav,
      prefs: frame + '<path d="M58 22h44M58 36h44M58 50h44M58 64h44" class="g-line"/><circle cx="90" cy="22" r="4" class="g-accent"/><circle cx="72" cy="36" r="4" class="g-accent"/><circle cx="96" cy="50" r="4" class="g-accent"/><rect x="86" y="61" width="12" height="6" rx="3" class="g-accent"/>' + nav,
      device: frame + '<path d="M55 18h50v42H55z" class="g-soft"/><circle cx="68" cy="34" r="5" class="g-accent"/><circle cx="92" cy="46" r="5" class="g-accent"/><path d="M70 37 90 44" class="g-line"/><path d="M58 70h44M58 80h30" class="g-line"/>' + nav,
      deviceBind: frame + '<path d="M58 18h44v28H58z" class="g-soft"/><circle cx="80" cy="32" r="7" class="g-accent"/><rect x="54" y="54" width="52" height="34" rx="8" class="g-soft"/><path d="M60 66h40M60 76h26" class="g-line"/><circle cx="94" cy="78" r="5" class="g-accent"/>' + nav,
      sound: frame + '<rect x="58" y="18" width="44" height="46" rx="10" class="g-soft"/><circle cx="80" cy="41" r="10" class="g-accent"/><path d="M63 74h34M63 84h24" class="g-line"/><path d="M72 96h16" class="g-accent"/>' + nav,
      soundCustom: frame + '<path d="M58 20h44v14H58z" class="g-soft"/><path d="M58 42h44v12H58z" class="g-soft"/><path d="M58 64h44v12H58z" class="g-soft"/><circle cx="94" cy="48" r="4" class="g-accent"/><circle cx="94" cy="70" r="4" class="g-accent"/>' + nav,
      settings: frame + '<circle cx="80" cy="28" r="9" class="g-accent"/><path d="M58 50h44M58 62h44M58 74h44" class="g-line"/><circle cx="94" cy="62" r="4" class="g-accent"/><rect x="86" y="70" width="16" height="8" rx="4" class="g-accent"/>' + nav
    };
    return '<svg class="guide-svg" viewBox="0 0 160 120" fill="none" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round">' + (art[key] || art.home) + '</svg>';
  }
  function coachHTML() {
    var steps = tutorialSteps();
    var i = Math.max(0, Math.min(state.tutorialStep, steps.length - 1));
    var s = steps[i];
    var dots = steps.map(function (_, n) {
      return '<button class="coach-dot' + (n === i ? ' on' : '') + '" data-action="coach-goto" data-step="' + n +
        '" aria-label="' + tr('第 ' + (n + 1) + ' 步') + '"></button>';
    }).join('');
    return '<div class="coach-layer">' +
      '<div class="coach-spot" id="coach-spot"></div>' +
      '<div class="coach-panel">' +
        '<div class="coach-top"><span>' + tr('第 ' + (i + 1) + ' 步 / 共 ' + steps.length + ' 步') + '</span>' +
        '<button data-action="coach-skip">' + tr('跳过') + '</button></div>' +
        '<div class="coach-title">' + tr(s.title) + '</div>' +
        '<div class="coach-body">' + tr(s.body) + '</div>' +
        '<div class="coach-dots">' + dots + '</div>' +
        '<div class="coach-actions">' +
          '<button class="btn" data-action="coach-prev"' + (i === 0 ? ' disabled' : '') + '>' + tr('上一步') + '</button>' +
          '<button class="btn btn-primary" data-action="coach-next">' + tr(i === steps.length - 1 ? '开始使用' : '下一步') + '</button>' +
        '</div>' +
      '</div>' +
    '</div>';
  }
  function positionCoachSpot() {
    var steps = tutorialSteps();
    var s = steps[Math.max(0, Math.min(state.tutorialStep, steps.length - 1))];
    var spot = $('#coach-spot');
    var screen = $('.device-screen');
    if (!spot || !screen) return;
    var sr = screen.getBoundingClientRect();
    var target = s && s.target ? document.querySelector(s.target) : null;
    var r = target ? target.getBoundingClientRect() : { left: sr.left + 16, top: sr.top + 72, width: sr.width - 32, height: 120 };
    var pad = 6;
    var left = Math.max(4, r.left - sr.left - pad);
    var top = Math.max(4, r.top - sr.top - pad);
    var width = Math.min(sr.width - 8, r.width + pad * 2);
    var height = Math.min(sr.height - 8, r.height + pad * 2);
    if (s && s.target === '.bottom-nav') {
      left = 12;
      width = Math.max(40, sr.width - 24);
      height = Math.max(20, sr.height - 12 - top);
    }
    spot.style.left = left + 'px';
    spot.style.top = top + 'px';
    spot.style.width = width + 'px';
    spot.style.height = height + 'px';
    var panel = $('.coach-panel');
    if (panel) {
      if (r.top - sr.top > sr.height * 0.55) panel.classList.add('top');
      else panel.classList.remove('top');
    }
  }
  function setCoachStep(n) {
    var steps = tutorialSteps();
    n = Math.max(0, Math.min(n, steps.length - 1));
    state.tutorialStep = n;
    var s = steps[n];
    if (state.view !== s.view) {
      state.view = s.view;
      state.overlay = null;
      state.sheet = null;
      state.sidebarOpen = false;
      render();
    }
    state.overlay = { type: 'coach', step: n };
    renderOverlay();
  }
  function startCoach() {
    state.tutorialStep = 0;
    setCoachStep(0);
  }
  function finishCoach() {
    state.overlay = null;
    state.tutorialStep = 0;
    state.tutorialDone = true;
    saveTutorialDone();
    state.view = 'link';
    render();
    toast('准备就绪，开始记录吧');
  }

  /* ---------------- 修改密码 ---------------- */
  function passwordHTML() {
    var reset = state.passwordMode === 'reset';
    var accountField = reset
      ? '<div class="form-row"><div class="form-label">' + tr('手机号或邮箱') + '</div><input class="form-input" id="pw-user" placeholder="' + tr('请输入手机号或邮箱') + '" value="' + escapeHTML(state.passwordAccount || '') + '"></div>'
      : '<div class="form-row"><div class="form-label">' + tr('原密码') + '</div><input class="form-input" id="pw-old" type="password" placeholder="' + tr('请输入原密码') + '"></div>';
    return '<div class="page">' +
      '<div class="form-group">' + accountField +
        '<div class="form-row"><div class="form-label">' + tr('新密码') + '</div><input class="form-input" id="pw-new" type="password" placeholder="' + tr('请输入新密码') + '"></div>' +
        '<div class="form-row"><div class="form-label">' + tr('确认密码') + '</div><input class="form-input" id="pw-confirm" type="password" placeholder="' + tr('请再次输入新密码') + '"></div>' +
      '</div>' +
      '<div class="form-actions"><button class="btn btn-primary" data-action="save-password">' + tr(reset ? '确认新密码' : '保存') + '</button></div>' +
      (reset ? '<div class="form-actions"><button class="btn" data-action="back-to-login">' + tr('返回登录') + '</button></div>' : '') +
    '</div>';
  }

  /* ---------------- 成就等级 ---------------- */
  function achievementAvatarHTML(lv, selected) {
    var avatar = String(state.pref.avatar || '');
    var inner = avatar.indexOf('data:') === 0
      ? '<img src="' + escapeHTML(avatar) + '" alt="">'
      : escapeHTML(state.link.icon || '🐾');
    var frameClass = 'frame-' + lv;
    var badge = '';
    if (selected) {
      var frameIdx = AVATAR_FRAMES.indexOf(state.pref.avatarFrame);
      if (frameIdx >= 0) frameClass = 'frame-' + (frameIdx + 1);
      var animal = ANIMAL_FRAMES.filter(function (a) { return a.name === state.pref.animalFrame; })[0];
      if (animal) badge = '<i class="animal-badge">' + escapeHTML(animal.animal) + '</i>';
    }
    return '<span class="achv-avatar ' + frameClass + '">' + inner + badge + '</span>';
  }
  function achievementHTML() {
    var level = getLevel();
    var count = getItems().filter(function (it) { return !it.trashed; }).length;
    var next = ACHIEVEMENT_LEVELS.filter(function (l) { return l.need > count; })[0];
    var percent = next ? Math.min(100, Math.round(count / next.need * 100)) : 100;
    var levels = ACHIEVEMENT_LEVELS.map(function (l) {
      var unlocked = count >= l.need;
      return '<div class="level-chip' + (l.level === level.level ? ' current' : '') + (unlocked ? '' : ' locked') + '">' +
        '<span class="level-no">Lv.' + l.level + '</span>' + achievementAvatarHTML(l.level) +
        '<span class="level-name">' + tr(l.name) + '</span><span class="level-need">' + (unlocked ? tr('已解锁') : l.need + tr('件')) + '</span></div>';
    }).join('');
    function skinButtons(list, kind, value) {
      return list.map(function (item, i) {
        var name = typeof item === 'string' ? item : item.name;
        var need = typeof item === 'string' ? ACHIEVEMENT_LEVELS[i].need : item.need;
        var unlocked = count >= need;
        var active = value === name;
        var preview = kind === 'animal'
          ? '<span class="animal-chip">' + (item.animal || '🐾') + '</span>'
          : '<span class="mini-preview frame-' + (i + 1) + '"></span>';
        return '<button class="dress-chip' + (active ? ' active' : '') + (unlocked ? '' : ' locked') + '" data-action="set-frame" data-kind="' + kind + '" data-frame="' + escapeHTML(name) + '"' + (unlocked ? '' : ' disabled') + '>' +
          preview + '<span>' + tr(name) + '</span>' + (unlocked ? '' : '<small>Lv.' + (kind === 'animal' ? item.level : i + 1) + '</small>') + '</button>';
      }).join('');
    }
    return '<div class="page achievement-page">' +
      '<div class="achievement-hero">' +
        '<span class="achv-spark s1">✦</span><span class="achv-spark s2">✧</span><span class="achv-spark s3">✦</span>' +
        '<span class="achv-level-tag">Lv.' + level.level + '</span>' +
        '<div class="achievement-card-art">' + achievementAvatarHTML(level.level, true) + '</div>' +
        '<div class="achievement-info"><div class="achievement-name">' + tr('第 ' + level.level + ' 级 · ' + level.name) + '</div>' +
          '<div class="muted small">' + tr('已收纳') + ' ' + count + ' ' + tr('件物品') + ' · ' + tr('卡面') + '：' + tr(state.pref.frame || level.card) + '</div>' +
          '<div class="progress"><i style="width:' + percent + '%"></i></div>' +
          '<div class="muted small">' + (next ? tr('距离下一级还需') + ' ' + (next.need - count) + ' ' + tr('件') : tr('已达最高等级')) + '</div>' +
        '</div></div>' +
      '<div class="section-title achv-title">' + tr('等级') + '<span class="muted small">' + tr('已解锁') + ' ' + ACHIEVEMENT_LEVELS.filter(function (l) { return count >= l.need; }).length + '/' + ACHIEVEMENT_LEVELS.length + '</span></div>' +
      '<div class="level-row">' + levels + '</div>' +
      '<div class="achv-groups">' +
        '<div class="achv-group"><div class="achv-label">' + tr('卡面') + '</div><div class="dress-row">' + skinButtons(CARD_SKINS, 'card', state.pref.frame) + '</div></div>' +
        '<div class="achv-group"><div class="achv-label">' + tr('头像框') + '</div><div class="dress-row">' + skinButtons(AVATAR_FRAMES, 'frame', state.pref.avatarFrame) + '</div></div>' +
        '<div class="achv-group"><div class="achv-label">' + tr('动物头像框') + '</div><div class="dress-row animal-row">' + skinButtons(ANIMAL_FRAMES, 'animal', state.pref.animalFrame) + '</div></div>' +
      '</div>' +
    '</div>';
  }

  /* ---------------- 登录 / 注册 ---------------- */
  function authHTML() {
    var reg = state.authMode === 'register';
    return '<div class="page auth-page">' +
      '<div class="auth-brand"><div class="auth-logo" role="img" aria-label="' + tr('寻迹') + '"></div><h1>' + tr('寻迹') + '</h1><p>' + tr('物品定位与声音呼唤助手') + '</p></div>' +
      '<div class="auth-card">' +
        '<div class="auth-tabs">' +
          '<button class="' + (reg ? '' : 'active') + '" data-action="auth-mode" data-mode="login">' + tr('登录') + '</button>' +
          '<button class="' + (reg ? 'active' : '') + '" data-action="auth-mode" data-mode="register">' + tr('注册') + '</button>' +
        '</div>' +
        '<div class="auth-field"><label>' + tr('手机号或邮箱') + '</label><input id="auth-user" class="form-input" placeholder="' + tr('请输入手机号或邮箱') + '"></div>' +
        '<div class="auth-field"><label>' + tr('密码') + '</label><input id="auth-pass" class="form-input" type="password" placeholder="' + tr('请输入密码') + '"></div>' +
        (reg ? '<div class="auth-field"><label>' + tr('确认密码') + '</label><input id="auth-pass2" class="form-input" type="password" placeholder="' + tr('请再次输入密码') + '"></div>' : '') +
        '<button class="btn btn-primary auth-submit" data-action="auth-submit">' + tr(reg ? '注册并进入' : '登录并继续') + '</button>' +
        '<button class="auth-forgot" data-action="forgot-password">' + tr('忘记密码？') + '</button>' +
      '</div>' +
    '</div>';
  }

  /* ---------------- 隐藏注册页（#register 访问） ---------------- */
  function registerHTML() {
    return '<div class="page">' +
      '<div class="form-group">' +
        '<div class="form-row"><div class="form-label">' + tr('手机号或邮箱') + '</div><input class="form-input" id="reg-user" placeholder="' + tr('请输入手机号或邮箱') + '"></div>' +
        '<div class="form-row"><div class="form-label">' + tr('密码') + '</div><input class="form-input" id="reg-pass" type="password" placeholder="' + tr('请输入密码') + '"></div>' +
        '<div class="form-row"><div class="form-label">' + tr('确认密码') + '</div><input class="form-input" id="reg-pass2" type="password" placeholder="' + tr('请再次输入密码') + '"></div>' +
      '</div>' +
      '<div class="form-actions"><button class="btn btn-primary" data-action="register-submit">' + tr('注册') + '</button></div>' +
    '</div>';
  }

  /* ---------------- 显示偏好（静态可切换） ---------------- */
  function prefSegment(key, opts) {
    return '<div class="pref-segment">' + opts.map(function (o) {
      return '<div class="pref-seg' + (state.pref[key] === o.value ? ' active' : '') + '" data-action="set-pref" data-key="' + key + '" data-value="' + o.value + '">' + o.label + '</div>';
    }).join('') + '</div>';
  }
  function prefRadios(key, opts) {
    return opts.map(function (o) {
      return '<div class="pref-radio-row" data-action="set-pref" data-key="' + key + '" data-value="' + o.value + '">' +
        '<span class="radio-dot' + (state.pref[key] === o.value ? ' on' : '') + '"></span><span>' + o.label + '</span></div>';
    }).join('');
  }
  function prefToggle(key, title, sub) {
    return '<div class="pref-radio-row" data-action="toggle-pref" data-key="' + key + '">' +
      '<div class="s-main"><div class="s-title">' + title + '</div><div class="s-sub">' + sub + '</div></div>' +
      '<span class="switch' + (state.pref[key] ? ' on' : '') + '"></span></div>';
  }
  function prefsHTML() {
    var p = state.pref;
    var layoutName = { simple: '简洁列表', detail: '详细列表', gallery: '画廊卡片' }[p.layout] || '简洁列表';
    var preview = p.layout === 'gallery'
      ? '<div class="option-grid" style="grid-template-columns:repeat(2,1fr);padding:0">' +
          '<div class="option-cell"><span class="opt-icon">🐄</span><span>纯牛奶</span></div>' +
          '<div class="option-cell"><span class="opt-icon">🐱</span><span>抹茶面膜</span></div></div>'
      : '<div class="item-list" style="gap:6px"><div class="item-card" style="padding:8px"><div class="item-thumb" style="width:42px;height:42px;font-size:22px">🐄</div>' +
        '<div class="item-main"><div class="item-name">纯牛奶</div><div class="item-meta">' + (p.layout === 'detail' ? '冷藏 · 食品 · 6 件' : '冷藏') + '</div></div>' +
        '<div class="item-right"><div class="item-days soon">剩 3 天</div></div></div></div>';
    return '<div class="page prefs-page">' +
      '<div class="pref-preview"><div class="pref-preview-label">当前预览 · ' + layoutName + '</div>' + preview + '</div>' +
      '<div class="pref-block"><div class="pref-title">列表布局</div>' +
        prefSegment('layout', [{ value: 'simple', label: '简洁' }, { value: 'detail', label: '详细' }, { value: 'gallery', label: '画廊' }]) + '</div>' +
      '<div class="pref-block"><div class="pref-title">记录方式</div>' +
        prefRadios('recordMode', [{ value: 'single', label: '单条记录' }, { value: 'merged', label: '合并记录' }]) + '</div>' +
      '<div class="pref-block"><div class="pref-title">首页优先排序</div>' +
        prefRadios('priority', [{ value: 'remain', label: '按剩余天数' }, { value: 'stock', label: '按库存数量' }]) + '</div>' +
      '<div class="pref-block"><div class="pref-title">剩余时间显示</div>' +
        prefRadios('remainStyle', [{ value: 'days', label: '显示天数' }, { value: 'percent', label: '显示百分比' }]) + '</div>' +
      '<div class="pref-block"><div class="pref-title">日期格式</div>' +
        prefRadios('dateFormat', [{ value: 'ymd', label: '年-月-日' }, { value: 'dmy', label: '日/月/年' }]) + '</div>' +
      '<div class="pref-block"><div class="pref-title">统计规则</div>' +
        prefRadios('statRule', [{ value: 'quantity', label: '按数量统计' }, { value: 'kind', label: '按种类统计' }]) + '</div>' +
      '<div class="pref-block"><div class="pref-title">其他</div>' +
        prefToggle('includeChildren', '包含子文件夹', '文件夹统计时计入子文件夹') +
        prefToggle('showArchived', '显示已归档', '归档物品也出现在列表中') +
        prefToggle('includeProduceDay', '包含生产日', '计算剩余天数时计入生产当天') + '</div>' +
      '<p class="muted small center" style="margin-top:4px">偏好设置保存在本机，仅影响界面显示</p>' +
    '</div>';
  }

  /* ---------------- 联动页 ---------------- */
  function normalizeLocatorLink(raw) {
    var s = String(raw || '').trim();
    if (!s) return '';
    var m = s.match(/[?&]id=([0-9a-fA-F-]{8,48})/);
    if (!m) return '';
    return 'https://vipapi.18gps.net//CheTT/CheTTgetPosition.aspx?id=' + m[1] + '&lang=cn';
  }
  function locatorId() {
    var m = String(state.locatorShare || '').match(/[?&]id=([0-9a-fA-F-]{8,48})/);
    return m ? m[1] : '';
  }
  function loadLocatorLink() {
    try { state.locatorShare = normalizeLocatorLink(localStorage.getItem(LOCATOR_KEY)) || ''; } catch (e) { state.locatorShare = ''; }
    /* 旧分享链接已失效：检测到旧ID则清除，改用新默认链接 */
    if (state.locatorShare && state.locatorShare.indexOf(OLD_LOCATOR_ID) >= 0) {
      state.locatorShare = '';
      try { localStorage.removeItem(LOCATOR_KEY); } catch (e) {}
    }
    if (!state.locatorShare) state.locatorShare = normalizeLocatorLink(DEFAULT_LOCATOR_LINK);
    state.locatorApi = DEFAULT_LOCATOR_API;
  }
  function saveLocatorLink(raw, apiRaw) {
    var url = normalizeLocatorLink(raw);
    if (!url) { toast('请粘贴正确的设备定位分享链接（含 id 参数）'); return; }
    state.locatorShare = url;
    state.locatorApi = String(apiRaw || '').trim().replace(/\/+$/, '');
    try { localStorage.setItem(LOCATOR_KEY, url); } catch (e) {}
    try { localStorage.setItem(LOCATOR_API_KEY, state.locatorApi); } catch (e) {}
    state.locatorFix = null;
    render();
    toast('定位器设置已保存');
  }
  function loadDeviceBind() {
    try {
      var raw = localStorage.getItem(DEVICE_BIND_KEY);
      state.deviceBind = raw ? JSON.parse(raw) : null;
      state.deviceVerified = !!(state.deviceBind && state.deviceBind.verified &&
        String(state.deviceBind.deviceNo || '') === DEFAULT_DEVICE_NO);
      if (!state.deviceVerified) state.deviceBind = null;
    } catch (e) { state.deviceBind = null; state.deviceVerified = false; }
  }
  function validLocalDevice(no, pwd) {
    return String(no || '').trim() === DEFAULT_DEVICE_NO && String(pwd || '') === DEFAULT_DEVICE_PWD;
  }
  function persistDeviceBind() {
    try {
      if (state.deviceBind) localStorage.setItem(DEVICE_BIND_KEY, JSON.stringify(state.deviceBind));
      else localStorage.removeItem(DEVICE_BIND_KEY);
    } catch (e) {}
  }
  function normalizeDeviceApi(raw) { return String(raw || '').trim().replace(/\/+$/, ''); }
  function loadDeviceApi() {
    try {
      var raw = localStorage.getItem(DEVICE_API_KEY);
      var d = raw ? JSON.parse(raw) : {};
      state.deviceApi = normalizeDeviceApi(d.api) || DEFAULT_DEVICE_API;
      state.deviceShareCode = String(d.shareCode || '').trim().toUpperCase();
    } catch (e) { state.deviceApi = DEFAULT_DEVICE_API; state.deviceShareCode = ''; }
  }
  function saveDeviceApi() {
    try {
      localStorage.setItem(DEVICE_API_KEY, JSON.stringify({ api: state.deviceApi, shareCode: state.deviceShareCode }));
    } catch (e) {}
  }
  function parseLocatorPayload(payload) {
    if (payload && payload.success === false) {
      return { ok: false, error: payload.errorCode === '403' ? '分享已过期或参数无效' : '定位接口返回异常' };
    }
    var key = payload && payload.key || {};
    var rec = payload && payload.records && payload.records[0];
    if (!rec) return { ok: false, error: '设备暂无定位数据' };
    function idx(name, fallback) { return key[name] !== undefined ? key[name] : fallback; }
    function num(v) { return Number(v || 0); }
    return {
      ok: true,
      lat: num(rec[idx('lat', idx('weidu', 3))]),
      lng: num(rec[idx('lng', idx('jingdu', 2))]),
      time: rec[idx('datetime', 6)] || null,
      reportTime: rec[idx('heart_time', idx('sys_time', 7))] || null,
      speed: rec[idx('speed', idx('su', 8))] || '',
      battery: rec[idx('battery', idx('electric', 20))] || '',
      device: rec[idx('device', idx('user_name', 1))] || '',
      expire: rec[idx('expire_date', 17)] || ''
    };
  }
  function parseLocatorParams(html) {
    var text = String(html || '');
    var m = text.match(/[?&]mds=([0-9a-fA-F]{16,64})/i);
    var objectid = LOCATOR_DIRECT_OBJ;
    var pm = text.match(/new\s+Program\s*\(([\s\S]*?)\)/);
    if (pm) {
      var quoted = pm[1].match(/"[^"]*"|'[^']*'/g) || [];
      for (var i = 0; i < quoted.length; i++) {
        var v = quoted[i].slice(1, -1);
        if (/^[0-9a-fA-F-]{16,64}$/.test(v)) { objectid = v; break; }
      }
    }
    return m ? { mds: m[1], objectid: objectid.replace(/-/g, '') } : null;
  }
  function fetchLocatorParams(done) {
    var called = false;
    function finish(v) { if (called) return; called = true; done(v); }
    var timer = setTimeout(function () { finish(null); }, 8000);
    fetch(state.locatorShare || DEFAULT_LOCATOR_LINK, { cache: 'no-store' })
      .then(function (r) { return r.text(); })
      .then(function (html) { clearTimeout(timer); finish(parseLocatorParams(html)); })
      .catch(function () { clearTimeout(timer); finish(null); });
  }
  function locatorJSONP(params, done) {
    if (!params || !params.mds || !params.objectid) { done({ ok: false, error: '定位参数无效' }); return; }
    var cbName = 'locatorCb' + Date.now();
    var script = null, timer = null, called = false;
    function cleanup() {
      if (script && script.parentNode) script.parentNode.removeChild(script);
      if (timer) clearTimeout(timer);
      try { delete window[cbName]; } catch (e) { window[cbName] = null; }
    }
    function finish(d) { if (called) return; called = true; cleanup(); done(d); }
    window[cbName] = function (payload) { finish(parseLocatorPayload(payload)); };
    var u = 'https://vipapi.18gps.net/GetDateServices.asmx/GetDate?method=getUserAndGpsInfoByIDsUtc' +
      '&school_id=&custid=&mapType=&option=cn&user_id=' + encodeURIComponent(params.objectid) +
      '&callback=' + cbName + '&mds=' + encodeURIComponent(params.mds) + '&t=' + Date.now();
    script = document.createElement('script');
    script.src = u;
    script.onerror = function () { finish({ ok: false, error: '网络读取失败' }); };
    (document.head || document.body || document.documentElement).appendChild(script);
    timer = setTimeout(function () { finish({ ok: false, error: '读取超时' }); }, 10000);
  }
  function refreshLocator() {
    var id = locatorId();
    if (!id && !(state.deviceApi && state.deviceShareCode)) { toast('分享链接无效'); return; }
    state.locatorLoading = true;
    render();
    var finished = false;
    function finish(d) {
      if (finished) return;
      finished = true;
      state.locatorLoading = false;
      if (!d || !d.ok) {
        render();
        toast('读取位置失败：' + ((d && d.error) || '网络错误'));
        return;
      }
      if (d.shareUrl) {
        var linked = normalizeLocatorLink(d.shareUrl);
        if (linked && linked !== state.locatorShare) {
          state.locatorShare = linked;
          try { localStorage.setItem(LOCATOR_KEY, linked); } catch (e) {}
        }
      }
      if (d.itemName || d.photo) {
        var bound = state.deviceBind || {};
        if (d.itemName) bound.itemName = d.itemName;
        if (d.photo) bound.photo = d.photo;
        if (d.deviceNo) bound.deviceNo = d.deviceNo;
        state.deviceBind = bound;
        persistDeviceBind();
      }
      state.locatorFix = d;
      if (state.myPos && d.lat && d.lng) state.locatorDistance = distanceMeters(state.myPos.lat, state.myPos.lng, d.lat, d.lng);
      if (state.myPos && !state.locatorDistance) state.locatorDistance = 0;
      render();
      toast('位置已更新');
    }
    function workerFallback() {
      var api = state.locatorApi;
      if (!api) { finish({ ok: false, error: '定位参数已过期' }); return; }
      var sep = api.indexOf('?') >= 0 ? '&' : '?';
      fetch(api + sep + 'id=' + encodeURIComponent(id) + '&t=' + Date.now(), { cache: 'no-store' })
        .then(function (r) { return r.json(); })
        .then(finish)
        .catch(function () { finish({ ok: false, error: '分享已过期或网络不可用' }); });
    }
    function readDirect() {
      if (!id) { finish({ ok: false, error: '分享链接无效' }); return; }
      fetchLocatorParams(function (params) {
        if (!params) { workerFallback(); return; }
        locatorJSONP(params, function (d) {
          if (d && d.ok) finish(d); else workerFallback();
        });
      });
    }
    function cloudFallback() { readDirect(); }
    if (state.deviceApi && state.deviceShareCode) {
      fetch(state.deviceApi + '/api/locate?code=' + encodeURIComponent(state.deviceShareCode) + '&t=' + Date.now(), { cache: 'no-store' })
        .then(function (r) { return r.json(); })
        .then(function (res) {
          if (res && res.ok) finish(res); else cloudFallback();
        })
        .catch(cloudFallback);
      return;
    }
    readDirect();
  }
  function locatorTimeText(ts) {
    var n = Number(ts);
    if (!n || isNaN(n)) return String(ts || '');
    var d = new Date(n);
    if (isNaN(d.getTime())) return String(ts);
    function p(v) { return v < 10 ? '0' + v : '' + v; }
    return d.getFullYear() + '-' + p(d.getMonth() + 1) + '-' + p(d.getDate()) + ' ' +
      p(d.getHours()) + ':' + p(d.getMinutes()) + ':' + p(d.getSeconds());
  }
  function outOfChina(lng, lat) {
    return lng < 72.004 || lng > 137.8347 || lat < 0.8293 || lat > 55.8271;
  }
  function transformLat(x, y) {
    var pi = Math.PI;
    var ret = -100 + 2 * x + 3 * y + 0.2 * y * y + 0.1 * x * y + 0.2 * Math.sqrt(Math.abs(x));
    ret += (20 * Math.sin(6 * x * pi) + 20 * Math.sin(2 * x * pi)) * 2 / 3;
    ret += (20 * Math.sin(y * pi) + 40 * Math.sin(y / 3 * pi)) * 2 / 3;
    ret += (160 * Math.sin(y / 12 * pi) + 320 * Math.sin(y * pi / 30)) * 2 / 3;
    return ret;
  }
  function transformLng(x, y) {
    var pi = Math.PI;
    var ret = 300 + x + 2 * y + 0.1 * x * x + 0.1 * x * y + 0.1 * Math.sqrt(Math.abs(x));
    ret += (20 * Math.sin(6 * x * pi) + 20 * Math.sin(2 * x * pi)) * 2 / 3;
    ret += (20 * Math.sin(x * pi) + 40 * Math.sin(x / 3 * pi)) * 2 / 3;
    ret += (150 * Math.sin(x / 12 * pi) + 300 * Math.sin(x / 30 * pi)) * 2 / 3;
    return ret;
  }
  function wgs84ToGcj02(lat, lng) {
    lat = Number(lat) || 0;
    lng = Number(lng) || 0;
    if (outOfChina(lng, lat)) return { lat: lat, lng: lng };
    var a = 6378245.0, ee = 0.00669342162296594323, pi = Math.PI;
    var dLat = transformLat(lng - 105.0, lat - 35.0);
    var dLng = transformLng(lng - 105.0, lat - 35.0);
    var radLat = lat / 180.0 * pi;
    var magic = Math.sin(radLat);
    magic = 1 - ee * magic * magic;
    var sqrtMagic = Math.sqrt(magic);
    dLat = dLat * 180.0 / ((a * (1 - ee)) / (magic * sqrtMagic) * pi);
    dLng = dLng * 180.0 / (a / sqrtMagic * Math.cos(radLat) * pi);
    return { lat: lat + dLat, lng: lng + dLng };
  }
  function mapCoords(lat, lng, provider) {
    return wgs84ToGcj02(lat, lng);
  }
  function gcj02ToBd09(lat, lng) {
    var x = Number(lng) || 0, y = Number(lat) || 0;
    if (outOfChina(x, y)) return { lat: y, lng: x };
    var pi = Math.PI, ee = 0.00669342162296594323, a = 6378245.0;
    var dLat = transformLat(x - 105.0, y - 35.0);
    var dLng = transformLng(x - 105.0, y - 35.0);
    var radLat = y / 180.0 * pi;
    var magic = Math.sin(radLat);
    magic = 1 - ee * magic * magic;
    var sqrtMagic = Math.sqrt(magic);
    dLat = dLat * 180.0 / ((a * (1 - ee)) / (magic * sqrtMagic) * pi);
    dLng = dLng * 180.0 / (a / sqrtMagic * Math.cos(radLat) * pi);
    var mgLat = y + dLat, mgLng = x + dLng;
    var z = Math.sqrt(mgLng * mgLng + mgLat * mgLat) + 0.00002 * Math.sin(mgLat * pi * 3000.0 / 180.0);
    var theta = Math.atan2(mgLat, mgLng) + 0.000003 * Math.cos(mgLng * pi * 3000.0 / 180.0);
    return { lat: z * Math.sin(theta) + 0.006, lng: z * Math.cos(theta) + 0.0085 };
  }
  function baiduJSCoords(lat, lng) {
    var gcj = wgs84ToGcj02(lat, lng);
    var x = gcj.lng, y = gcj.lat;
    var pi = Math.PI * 3000.0 / 180.0;
    var z = Math.sqrt(x * x + y * y) + 0.00002 * Math.sin(y * pi);
    var theta = Math.atan2(y, x) + 0.000003 * Math.cos(x * pi);
    return { lat: z * Math.sin(theta) + 0.006, lng: z * Math.cos(theta) + 0.0065 };
  }
  function mapProviderLabel(kind) {
    if (kind === 'baidu') return tr('百度地图');
    if (kind === 'qq') return tr('腾讯地图');
    return tr('高德地图');
  }
  function locatorAmapURL(embed) {
    var f = state.locatorFix;
    if (!f || !f.lat || !f.lng) return '';
    var name = encodeURIComponent((state.deviceBind && state.deviceBind.itemName) || ('物品 · ' + (f.device || '')));
    var to = mapCoords(f.lat, f.lng, 'amap');
    var from = (function () {
      var p = myAmapPoint();
      return p ? 'from=' + p.lng + ',' + p.lat + ',' + encodeURIComponent('我的位置') + '&' : '';
    })();
    return 'https://uri.amap.com/navigation?' + from + 'to=' + to.lng + ',' + to.lat + ',' + name +
      '&mode=car&policy=1&src=organizer&callnative=' + (embed ? '0' : '1');
  }
  function locatorMapURL(kind) {
    var f = state.locatorFix;
    if (!f || !f.lat || !f.lng) return '';
    var name = encodeURIComponent((state.deviceBind && state.deviceBind.itemName) || '物品');
    var p = mapCoords(f.lat, f.lng, kind);
    var me = kind === 'baidu' ? userBaiduPoint() : myAmapPoint();
    if (kind === 'baidu') {
      return 'https://api.map.baidu.com/direction?origin=' +
        (me ? me.lat + ',' + me.lng : '') + '&destination=' + p.lat + ',' + p.lng +
        '&mode=driving&region=全国&output=html&coord_type=gcj02&src=organizer';
    }
    if (kind === 'qq') {
      return 'https://apis.map.qq.com/uri/v1/routeplan?type=drive&from=' + encodeURIComponent('我的位置') +
        '&fromCoord=' + (me ? me.lat + ',' + me.lng : '') + '&to=' + name +
        '&toCoord=' + p.lat + ',' + p.lng + '&policy=0&referer=organizer';
    }
    return locatorAmapURL(false);
  }
  function distanceMeters(lat1, lng1, lat2, lng2) {
    var r = 6371000;
    function rad(v) { return v * Math.PI / 180; }
    var dLat = rad(lat2 - lat1), dLng = rad(lng2 - lng1);
    var a = Math.sin(dLat / 2) * Math.sin(dLat / 2) +
      Math.cos(rad(lat1)) * Math.cos(rad(lat2)) * Math.sin(dLng / 2) * Math.sin(dLng / 2);
    return 2 * r * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  }
  function distanceText(m) {
    return tr(m < 1000 ? Math.round(m) + ' 米' : (m / 1000).toFixed(1) + ' 公里');
  }
  function locationStatusText() {
    if (state.locatingMe) return '正在请求定位权限…';
    if (state.myGeoStatus === 'granted' && state.myPos) return '已获取我的位置';
    if (state.myGeoStatus === 'denied') return '定位权限未允许，请在浏览器地址栏允许定位';
    if (state.myGeoStatus === 'error') return '定位失败，请允许浏览器定位或开启系统定位服务';
    if (state.myGeoStatus === 'requesting') return '正在请求定位权限…';
    return '尚未获取我的位置';
  }
  function locationActionHTML() {
    if (state.myPos && state.myGeoStatus === 'granted') return '';
    if (state.locatingMe || state.myGeoStatus === 'requesting') return '';
    var label = state.myGeoStatus === 'denied' ? '重新开启定位' : '开启我的定位';
    return '<button class="location-permit-btn" data-action="request-my-location">' + label + '</button>';
  }
  function loadAmapGeo(cb) {
    if (typeof AMap === 'undefined') { cb(); return; }
    if (AMap.Geolocation) { cb(); return; }
    if (AMap.plugin) AMap.plugin('AMap.Geolocation', cb); else cb();
  }
  function ensureAmapGeo() {
    if (state.amapGeo) return state.amapGeo;
    if (typeof AMap === 'undefined' || !AMap.Geolocation) return null;
    state.amapGeo = new AMap.Geolocation({
      enableHighAccuracy: true, timeout: 15000, maximumAge: 0,
      showButton: false, showMarker: false, panToLocation: false,
      zoomToAccuracy: false, needAddress: false
    });
    return state.amapGeo;
  }
  function applyLocatedPoint(lat, lng, accuracy, silent, coordType) {
    var p = validPoint(lat, lng);
    if (!p) return false;
    state.myPos = { lat: p.lat, lng: p.lng, coordType: coordType === 'wgs84' ? 'wgs84' : 'gcj02' };
    state.myGeoAccuracy = Math.max(0, Number(accuracy) || 0);
    state.myGeoStatus = 'granted';
    state.locatingMe = false;
    var f = state.locatorFix;
    if (f && validPoint(f.lat, f.lng)) state.locatorDistance = distanceMeters(p.lat, p.lng, f.lat, f.lng);
    state.leaveAlertTriggered = !!(state.leaveAlertEnabled && state.locatorDistance != null && state.locatorDistance > 60);
    if (state.guiding) {
      ['small', 'full'].forEach(function (k) {
        var h = state.leaflet[k];
        if (h && h.map) syncAmapLocationObjects(h);
      });
      updateGuidanceFromLocation();
      refreshGuidanceHUD();
    } else {
      render();
      if (state.localNavigating) refreshRouteForAll();
    }
    if (!state.autoCenteredOnMe && !state.guiding && !state.localNavigating) {
      state.autoCenteredOnMe = true;
      var me = myAmapPoint();
      if (me) {
        ['small', 'full'].forEach(function (k) {
          var h = state.leaflet[k];
          if (!h || !h.map) return;
          try { h.map.setCenter([me.lng, me.lat]); } catch (e) {}
        });
      }
    }
    if (!silent) toast(state.locatorDistance != null ? '我到物品约 ' + distanceText(state.locatorDistance) : '已获取我的位置');
    return true;
  }
  function startAmapLocationWatch() {
    if (state.amapGeo && state.amapGeoWatch == null) {
      try {
        state.amapGeoWatch = state.amapGeo.watchPosition(function (status, result) {
          if (status === 'complete' && result && result.position) {
            applyLocatedPoint(result.position.lat, result.position.lng, result.accuracy, true);
          }
        });
      } catch (e) {}
    }
    if (navigator.geolocation && state.navBrowserWatch == null) {
      state.navBrowserWatch = navigator.geolocation.watchPosition(function (pos) {
        if (state.guiding && pos.coords.heading != null && isFinite(pos.coords.heading)) {
          state.navHeading = ((pos.coords.heading % 360) + 360) % 360;
          updateHeadingVisual();
        }
        applyLocatedPoint(pos.coords.latitude, pos.coords.longitude, pos.coords.accuracy, true, 'wgs84');
      }, function () {}, { enableHighAccuracy: true, timeout: 15000, maximumAge: 0 });
    }
  }
  function stopAmapLocationWatch() {
    if (state.amapGeo && state.amapGeoWatch != null) {
      try { state.amapGeo.clearWatch(state.amapGeoWatch); } catch (e) {}
    }
    if (state.navBrowserWatch != null && navigator.geolocation) {
      try { navigator.geolocation.clearWatch(state.navBrowserWatch); } catch (e) {}
    }
    state.amapGeoWatch = null;
    state.navBrowserWatch = null;
  }
  function fallbackBrowserLocation(silent) {
    if (!navigator.geolocation) {
      state.locatingMe = false;
      state.myGeoStatus = 'error';
      render();
      if (!silent) toast('当前浏览器不支持定位');
      return;
    }
    navigator.geolocation.getCurrentPosition(function (pos) {
      applyLocatedPoint(pos.coords.latitude, pos.coords.longitude, pos.coords.accuracy, silent, 'wgs84');
      if (state.localNavigating) startAmapLocationWatch();
    }, function (err) {
      state.locatingMe = false;
      state.myGeoStatus = err && err.code === 1 ? 'denied' : 'error';
      render();
      if (!silent) toast(state.myGeoStatus === 'denied' ? '定位权限被拒绝，请在浏览器设置中允许' : '定位失败，请开启手机定位服务后重试');
    }, { enableHighAccuracy: true, timeout: 15000, maximumAge: 0 });
  }
  function showMyDistance(silent) {
    state.locatingMe = true;
    state.myGeoStatus = 'requesting';
    render();
    loadAmapGeo(function () {
      var geo = ensureAmapGeo();
      if (!geo) { fallbackBrowserLocation(silent); return; }
      var settled = false;
      var fallbackTimer = setTimeout(function () {
        if (settled) return;
        settled = true;
        fallbackBrowserLocation(silent);
      }, 4000);
      try {
        geo.getCurrentPosition(function (status, result) {
          if (settled) return;
          settled = true;
          clearTimeout(fallbackTimer);
          if (status === 'complete' && result && result.position) {
            applyLocatedPoint(result.position.lat, result.position.lng, result.accuracy, silent);
            if (state.localNavigating) startAmapLocationWatch();
            return;
          }
          fallbackBrowserLocation(silent);
        });
      } catch (e) {
        if (settled) return;
        settled = true;
        clearTimeout(fallbackTimer);
        fallbackBrowserLocation(silent);
      }
    });
  }
  function updateLeaveAlertPosition(pos) {
    var lat = pos.coords.latitude, lng = pos.coords.longitude;
    var f = state.locatorFix;
    state.myPos = { lat: lat, lng: lng, coordType: 'wgs84' };
    state.myGeoStatus = 'granted';
    state.locatingMe = false;
    state.locatorDistance = f && f.lat && f.lng ? distanceMeters(lat, lng, f.lat, f.lng) : state.locatorDistance;
    state.leaveAlertTriggered = !!(state.leaveAlertEnabled && state.locatorDistance != null && state.locatorDistance > 60);
    render();
  }
  function startLeaveAlertWatch() {
    if (!navigator.geolocation || state.leaveAlertWatch != null) return;
    state.leaveAlertWatch = navigator.geolocation.watchPosition(updateLeaveAlertPosition, function (err) {
      state.myGeoStatus = err && err.code === 1 ? 'denied' : 'error';
      render();
    }, { enableHighAccuracy: true, maximumAge: 0, timeout: 20000 });
  }
  function stopLeaveAlertWatch() {
    if (navigator.geolocation && state.leaveAlertWatch != null) {
      try { navigator.geolocation.clearWatch(state.leaveAlertWatch); } catch (e) {}
    }
    state.leaveAlertWatch = null;
  }
  function toggleLeaveAlert() {
    state.leaveAlertEnabled = !state.leaveAlertEnabled;
    state.leaveAlertTriggered = false;
    try { localStorage.setItem(LEAVE_ALERT_KEY, state.leaveAlertEnabled ? '1' : '0'); } catch (e) {}
    if (state.leaveAlertEnabled) { toast('离开提醒定位已开启'); startLeaveAlertWatch(); }
    else { stopLeaveAlertWatch(); toast('离开提醒已关闭'); }
    render();
  }
  function locatorLiveText(fullTime) {
    var f = state.locatorFix;
    if (!f) return tr('等待刷新定位');
    var speed = Number(f.speed) || 0;
    var status = tr(speed > 0 ? '移动中' : '静止');
    var dist = state.locatorDistance != null ? tr(distanceText(state.locatorDistance)) : tr('获取中');
    var time = locatorTimeText(f.time);
    if (!fullTime && time.length >= 8) time = time.slice(-8);
    return tr('距你') + dist + ' · ' + status + (time ? ' · ' + time : '');
  }
  function locatorEmbedURL() {
    var f = state.locatorFix;
    var fallback = normalizeLocatorLink(state.locatorShare || DEFAULT_LOCATOR_LINK);
    if (!f || !f.lat || !f.lng) return fallback;
    var name = (state.deviceBind && state.deviceBind.itemName) || '物品';
    var p = mapCoords(f.lat, f.lng, 'baidu');
    if (!p.lat || !p.lng) return fallback;
    return 'https://api.map.baidu.com/marker?location=' + p.lat + ',' + p.lng +
      '&title=' + encodeURIComponent(name) +
      '&content=' + encodeURIComponent(locatorLiveText(true)) +
      '&output=html&coord_type=gcj02&src=organizer';
  }
  function mapHeaderPhotoHTML() {
    var b = state.deviceBind || {};
    var icon = b.photo
      ? '<img src="' + escapeHTML(b.photo) + '" alt="">'
      : escapeHTML(state.link.icon || '🐱');
    return '<span class="map-head-photo">' + icon + '</span>';
  }
  function locatorClockText(ts, withMs) {
    var n = Number(ts);
    if (!n || isNaN(n)) return String(ts || '—');
    var d = new Date(n);
    if (isNaN(d.getTime())) return String(ts);
    var text = d.getFullYear() + '/' + pad(d.getMonth() + 1) + '/' + pad(d.getDate()) + ' ' +
      pad(d.getHours()) + ':' + pad(d.getMinutes()) + ':' + pad(d.getSeconds());
    if (withMs) text += '.' + ('00' + d.getMilliseconds()).slice(-3);
    return text;
  }
  function locatorElapsedText(ts) {
    var n = Number(ts);
    if (!n || isNaN(n)) return '';
    var diff = Math.max(0, Math.floor((Date.now() - n) / 1000));
    var min = Math.floor(diff / 60), sec = diff % 60;
    if (min >= 60) return Math.floor(min / 60) + '小时' + (min % 60) + '分' + sec + '秒';
    return min + '分' + sec + '秒';
  }
  function mapItemBadgeHTML() {
    var b = state.deviceBind || {};
    var icon = b.photo
      ? '<img src="' + escapeHTML(b.photo) + '" alt="">'
      : escapeHTML(state.link.icon || '🐱');
    return '<div class="map-item-pin"><span class="map-item-photo">' + icon + '</span></div>';
  }
  function mapPhoneMarkerHTML() {
    return '<div class="map-phone-pin"><span class="map-phone-photo">📱</span></div>';
  }
  function validPoint(lat, lng) {
    var la = Number(lat), ln = Number(lng);
    if (!isFinite(la) || !isFinite(ln)) return null;
    if (la < -90 || la > 90 || ln < -180 || ln > 180) return null;
    if (la === 0 && ln === 0) return null;
    return { lat: la, lng: ln };
  }
  function itemPoint(item) {
    if (!item) return null;
    var direct = validPoint(item.lat, item.lng);
    if (direct) return direct;
    return item.position ? validPoint(item.position.lat, item.position.lng) : null;
  }
  function navTarget() {
    if (!state.deviceVerified) return null;
    var b = state.deviceBind || {};
    var f = state.locatorFix;
    var dp = f && validPoint(f.lat, f.lng);
    if (!dp) return null;
    return { point: dp, item: null, name: b.itemName || tr('物品'), image: b.photo || '', coordType: 'wgs84' };
  }
  function amapUserDotHTML() {
    if (!state.guiding) return '<div class="amap-user-dot"><span></span></div>';
    var deg = Math.round(state.navHeading || 0);
    return '<div class="amap-user-dot nav-user-dot" style="--nav-heading:' + deg + 'deg">' +
      '<div class="nav-heading-fan"></div>' +
      '<span class="nav-dir n">北</span><span class="nav-dir e">东</span>' +
      '<span class="nav-dir s">南</span><span class="nav-dir w">西</span>' +
      '<i class="nav-user-arrow"></i></div>';
  }
  function amapItemMarkerHTML(item) {
    var img = item.image || (item.images && item.images[0]) || '';
    var icon = img ? '<img src="' + escapeHTML(img) + '" alt="">' : escapeHTML(item.emoji || '📦');
    return '<div class="amap-item-pin"><span class="amap-item-photo">' + icon + '</span>' +
      '<span class="amap-item-label">' + escapeHTML(item.name || tr('物品')) + '</span></div>';
  }
  function itemInfoLines(item) {
    var lines = [];
    if (item.location) lines.push(tr('存放位置') + '：' + item.location);
    if (item.note) lines.push(tr('备注') + '：' + item.note);
    var p = itemPoint(item);
    if (p) lines.push(tr('纬度') + '：' + p.lat.toFixed(6) + '　' + tr('经度') + '：' + p.lng.toFixed(6));
    return lines;
  }
  function bindAmapItemInfo(marker, holder, item) {
    if (!marker || marker.__infoBound) return;
    marker.__infoBound = true;
    marker.on('click', function () {
      var pos = marker.getPosition && marker.getPosition();
      if (!pos) return;
      var img = item.image || (item.images && item.images[0]) || '';
      var photo = img ? '<img class="amap-info-photo" src="' + escapeHTML(img) + '" alt="">' : '';
      var content = '<div class="amap-info">' + photo + '<b>' + escapeHTML(item.name || tr('物品')) + '</b>' +
        itemInfoLines(item).map(function (line) { return '<span>' + escapeHTML(line) + '</span>'; }).join('') +
        '<button class="amap-info-nav" data-action="select-nav-item" data-id="' + escapeHTML(item.id) + '">' + tr('设为导航目的地') + '</button></div>';
      var info = new AMap.InfoWindow({ content: content, offset: new AMap.Pixel(0, -36), closeButton: true });
      info.open(holder.map, pos);
    });
  }
  function syncAmapLocationObjects(holder) {
    if (!holder || !holder.map) return;
    var up = userMapPoint();
    if (!up) {
      if (holder.userCircle) { try { holder.map.remove(holder.userCircle); } catch (e) {} holder.userCircle = null; }
      if (holder.userMarker) { try { holder.map.remove(holder.userMarker); } catch (e) {} holder.userMarker = null; }
      return;
    }
    var pos = [up.lng, up.lat];
    if (!holder.userMarker) {
      holder.userMarker = new AMap.Marker({ position: pos, content: amapUserDotHTML(), anchor: 'center', zIndex: 950, interactive: true });
      holder.map.add(holder.userMarker);
      bindAmapMarkerInfo(holder.userMarker, holder, tr('我的位置'), function (p) {
        var lines = [tr('纬度') + '：' + p.lat.toFixed(6), tr('经度') + '：' + p.lng.toFixed(6)];
        if (state.myGeoAccuracy) lines.push(tr('定位精度') + '：约 ' + Math.round(state.myGeoAccuracy) + tr('米'));
        return lines;
      });
    } else {
      holder.userMarker.setPosition(pos);
    }
    var acc = Number(state.myGeoAccuracy);
    if (acc > 0 && acc <= 150 && AMap.Circle) {
      if (!holder.userCircle) {
        holder.userCircle = new AMap.Circle({
          center: pos, radius: acc, fillColor: '#3b82f6', fillOpacity: 0.05,
          strokeColor: '#3b82f6', strokeOpacity: 0.25, strokeWeight: 1, zIndex: 400
        });
        holder.map.add(holder.userCircle);
      } else {
        holder.userCircle.setCenter(pos);
        holder.userCircle.setRadius(acc);
      }
    } else if (holder.userCircle) {
      try { holder.map.remove(holder.userCircle); } catch (e) {}
      holder.userCircle = null;
    }
  }
  function syncAmapItemMarkers(holder) {
    if (!holder || !holder.map) return;
    var items = getItems().filter(function (it) { return !it.trashed && itemPoint(it); });
    var sig = items.map(function (it) { return [it.id, it.lat, it.lng, it.name, it.image].join(':'); }).join('|');
    if (holder.itemMarkerSig === sig) return;
    (holder.itemMarkers || []).forEach(function (m) { try { holder.map.remove(m); } catch (e) {} });
    holder.itemMarkers = [];
    holder.itemMarkerSig = sig;
    items.forEach(function (item) {
      var p = itemPoint(item);
      var marker = new AMap.Marker({
        position: [p.lng, p.lat], content: amapItemMarkerHTML(item),
        anchor: 'bottom-center', zIndex: 800, interactive: true
      });
      holder.map.add(marker);
      marker.setClickable && marker.setClickable(false);
      holder.itemMarkers.push(marker);
    });
  }
  function mapLayerSwitchHTML() {
    return '<div class="map-layer-switch">' +
      '<button data-action="switch-map-layer" data-layer="road" class="' + (state.mapLayerKind === 'road' ? 'active' : '') + '">' + tr('地图') + '</button>' +
      '<button data-action="switch-map-layer" data-layer="satellite" class="' + (state.mapLayerKind === 'satellite' ? 'active' : '') + '">' + tr('卫星') + '</button></div>';
  }
  function myAmapPoint() {
    var m = state.myPos;
    if (!m || !m.lat || !m.lng) return null;
    return m.coordType === 'gcj02' ? { lat: Number(m.lat), lng: Number(m.lng) } : mapCoords(m.lat, m.lng, 'amap');
  }
  function userMapPoint() { return myAmapPoint(); }
  function userBaiduPoint() {
    var p = myAmapPoint();
    return p ? gcj02ToBd09(p.lat, p.lng) : null;
  }
  function fallbackTileURL(satellite) {
    return satellite
      ? 'https://webst0{s}.is.autonavi.com/appmaptile?style=6&scale=1&x={x}&y={y}&z={z}'
      : 'https://webrd0{s}.is.autonavi.com/appmaptile?lang=zh_cn&size=1&scale=1&style=8&x={x}&y={y}&z={z}';
  }
  function destroyLeafletMap(key) {
    var holder = state.leaflet[key];
    if (holder && holder.map) {
      try {
        if (holder.provider === 'baidu' && holder.map.clearOverlays) holder.map.clearOverlays();
        else if (holder.provider === 'tencent' && holder.map.destroy) holder.map.destroy();
        else if (holder.fallback && holder.map.remove) holder.map.remove();
        else if (holder.map.destroy) holder.map.destroy();
        else if (holder.map.remove) holder.map.remove();
      } catch (e) {}
    }
    state.leaflet[key] = {};
  }
  function applyMapLayerFor(key) {
    var holder = state.leaflet[key];
    if (!holder.map) return;
    if (holder.provider === 'baidu') { applyBaiduLayerFor(key); return; }
    if (holder.provider === 'tencent') { applyTencentLayerFor(key); return; }
    if (holder.fallback && typeof L !== 'undefined') {
      if (holder.tile) holder.map.removeLayer(holder.tile);
      holder.tile = L.tileLayer(fallbackTileURL(state.mapLayerKind === 'satellite'),
        { subdomains: '1234', tileSize: 128, zoomOffset: 1, minZoom: 3, maxZoom: 18, maxNativeZoom: 17 }).addTo(holder.map);
      return;
    }
    if (typeof AMap === 'undefined') return;
    if (holder.satelliteLayer) { holder.map.remove(holder.satelliteLayer); holder.satelliteLayer = null; }
    if (holder.roadLayer) { holder.map.remove(holder.roadLayer); holder.roadLayer = null; }
    holder.map.setMapStyle('amap://styles/normal');
    if (state.mapLayerKind === 'satellite') {
      holder.satelliteLayer = new AMap.TileLayer.Satellite();
      holder.roadLayer = new AMap.TileLayer.RoadNet();
      holder.map.add([holder.satelliteLayer, holder.roadLayer]);
    }
  }
  function applyMapLayer() {
    ['small', 'full'].forEach(applyMapLayerFor);
  }
  function baiduHTMLMarker(point, html, zIndex) {
    if (typeof BMap === 'undefined') return null;
    function HTMLMarker(p, markup, zi) {
      this._point = p;
      this._html = markup;
      this._zIndex = zi || 1000;
    }
    HTMLMarker.prototype = new BMap.Overlay();
    HTMLMarker.prototype.initialize = function (map) {
      this._map = map;
      this._div = document.createElement('div');
      this._div.className = 'baidu-html-marker';
      this._div.innerHTML = this._html;
      this._map.getPanes().markerPane.appendChild(this._div);
      return this._div;
    };
    HTMLMarker.prototype.draw = function () {
      if (!this._map || !this._div) return;
      var pos = this._map.pointToOverlayPixel(this._point);
      this._div.style.left = pos.x + 'px';
      this._div.style.top = pos.y + 'px';
      this._div.style.zIndex = String(this._zIndex);
    };
    HTMLMarker.prototype.setPoint = function (p) { this._point = p; this.draw(); };
    HTMLMarker.prototype.setHtml = function (html) {
      this._html = html;
      if (this._div) this._div.innerHTML = html;
    };
    return new HTMLMarker(point, html, zIndex);
  }
  function applyBaiduLayerFor(key) {
    var holder = state.leaflet[key];
    if (!holder.map || holder.provider !== 'baidu') return;
    if (state.mapLayerKind === 'satellite') {
      if (typeof BMAP_SATELLITE_MAP !== 'undefined') holder.map.setMapType(BMAP_SATELLITE_MAP);
    } else if (typeof BMAP_NORMAL_MAP !== 'undefined') {
      holder.map.setMapType(BMAP_NORMAL_MAP);
    }
  }
  function syncBaiduMap(id, el) {
    if (typeof BMap === 'undefined') { syncFallbackMap(id, el); return; }
    var key = id === 'leaflet-map' ? 'small' : 'full';
    try {
      var holder = state.leaflet[key];
      var f = state.locatorFix;
      var hasFix = !!(f && f.lat && f.lng);
      var centerBase = mapCenterPoint(hasFix, f);
      var cp = baiduJSCoords(centerBase.lat, centerBase.lng);
      var centerPoint = new BMap.Point(cp.lng, cp.lat);
      var deviceBase = deviceMapPoint(hasFix, f);
      var p = baiduJSCoords(deviceBase.lat, deviceBase.lng);
      var point = new BMap.Point(p.lng, p.lat);
      var coordKey = hasFix ? (p.lat + ',' + p.lng) : 'default';
      var up = userBaiduPoint();
      var itemHTML = '<div class="amap-item-marker">' + mapItemBadgeHTML() + '</div>';
      var phoneHTML = mapPhoneMarkerHTML();
      if (!holder.map || holder.provider !== 'baidu') {
        holder.map = new BMap.Map(el, { enableMapClick: false });
        holder.provider = 'baidu';
        holder.fallback = false;
        holder.tilesLoaded = false;
        try {
          holder.map.addEventListener('tilesloaded', function () { holder.tilesLoaded = true; });
        } catch (e) {}
        holder.tile = null;
        holder.satelliteLayer = null;
        holder.roadLayer = null;
        holder.map.centerAndZoom(centerPoint, key === 'small' ? 17 : 16);
        holder.map.enableScrollWheelZoom(true);
        if (hasFix) {
          holder.marker = baiduHTMLMarker(point, itemHTML, 1000);
          holder.map.addOverlay(holder.marker);
        }
        holder.coordKey = coordKey;
        if (up) {
          holder.userMarker = baiduHTMLMarker(new BMap.Point(up.lng, up.lat), phoneHTML, 900);
          holder.map.addOverlay(holder.userMarker);
        }
        applyBaiduLayerFor(key);
        setTimeout(function () {
          if (holder.map && holder.provider === 'baidu') {
            if (holder.map.checkResize) holder.map.checkResize();
            holder.map.centerAndZoom(centerPoint, key === 'small' ? 17 : 16);
          }
        }, 350);
        setTimeout(function () {
          if (!holder.map || holder.provider !== 'baidu') return;
          if (!baiduTilesReady(el, holder)) {
            state.baiduFailed = true;
            holder.map = null;
            holder.marker = null;
            holder.userMarker = null;
            showBaiduLoadError(el);
            toast('百度地图瓦片加载失败，请检查 Referer 白名单');
          }
        }, 1200);
      } else {
        if (holder.map.checkResize) holder.map.checkResize();
        if (!hasFix && holder.marker) { holder.map.removeOverlay(holder.marker); holder.marker = null; }
        if (hasFix) {
          if (holder.marker) {
            if (holder.marker.setHtml) holder.marker.setHtml(itemHTML);
            if (holder.marker.setPoint) holder.marker.setPoint(point);
          } else {
            holder.marker = baiduHTMLMarker(point, itemHTML, 1000);
            holder.map.addOverlay(holder.marker);
          }
        }
        if (up) {
          var phonePoint = new BMap.Point(up.lng, up.lat);
          if (holder.userMarker) {
            if (holder.userMarker.setHtml) holder.userMarker.setHtml(phoneHTML);
            if (holder.userMarker.setPoint) holder.userMarker.setPoint(phonePoint);
          } else {
            holder.userMarker = baiduHTMLMarker(phonePoint, phoneHTML, 900);
            holder.map.addOverlay(holder.userMarker);
          }
        } else if (holder.userMarker) {
          holder.map.removeOverlay(holder.userMarker);
          holder.userMarker = null;
        }
        if (holder.coordKey !== coordKey) {
          holder.coordKey = coordKey;
          holder.map.panTo(centerPoint);
        }
      }
    } catch (e) {
      el.innerHTML = '';
      state.leaflet[key] = {};
      syncFallbackMap(id, el);
    }
  }
  function tencentHTMLMarker(map, position, html, zIndex) {
    if (typeof TMap === 'undefined' || !TMap.DOMOverlay) return null;
    function Marker(options) {
      TMap.DOMOverlay.call(this, options);
    }
    Marker.prototype = new TMap.DOMOverlay();
    Marker.prototype.onInit = function (options) {
      this.position = options.position;
      this.html = options.html;
      this.zIndex = options.zIndex || 1000;
    };
    Marker.prototype.createDOM = function () {
      var div = document.createElement('div');
      div.className = 'tencent-html-marker';
      div.style.position = 'absolute';
      div.style.top = '0px';
      div.style.left = '0px';
      div.style.pointerEvents = 'none';
      div.innerHTML = this.html;
      this.dom = div;
      return div;
    };
    Marker.prototype.updateDOM = function () {
      if (!this.map || !this.position || !this.dom || !this.map.projectToContainer) return;
      var pixel = this.map.projectToContainer(this.position);
      var w = this.dom.clientWidth || 44;
      var h = this.dom.clientHeight || 66;
      this.dom.style.transform = 'translate3d(' + (pixel.getX() - w / 2) + 'px,' + (pixel.getY() - h) + 'px,0px)';
      this.dom.style.zIndex = String(this.zIndex);
    };
    Marker.prototype.setPosition = function (position) {
      this.position = position;
      this.updateDOM();
    };
    Marker.prototype.setHtml = function (html) {
      this.html = html;
      if (this.dom) this.dom.innerHTML = html;
      this.updateDOM();
    };
    return new Marker({ map: map, position: position, html: html, zIndex: zIndex });
  }
  function applyTencentLayerFor(key) {
    var holder = state.leaflet[key];
    if (!holder.map || holder.provider !== 'tencent' || !holder.map.setBaseMap) return;
    holder.map.setBaseMap({ type: state.mapLayerKind === 'satellite' ? 'satellite' : 'vector' });
  }
  function syncTencentMap(id, el) {
    if (typeof TMap === 'undefined' || !TMap.Map) { syncFallbackMap(id, el); return; }
    var key = id === 'leaflet-map' ? 'small' : 'full';
    try {
      var holder = state.leaflet[key];
      var f = state.locatorFix;
      var hasFix = !!(f && f.lat && f.lng);
      var centerBase = mapCenterPoint(hasFix, f);
      var cp = mapCoords(centerBase.lat, centerBase.lng, 'qq');
      var centerPoint = new TMap.LatLng(cp.lat, cp.lng);
      var deviceBase = deviceMapPoint(hasFix, f);
      var p = mapCoords(deviceBase.lat, deviceBase.lng, 'qq');
      var point = new TMap.LatLng(p.lat, p.lng);
      var coordKey = hasFix ? (p.lat + ',' + p.lng) : 'default';
      var upRaw = state.myPos && state.myPos.lat && state.myPos.lng ? state.myPos : null;
      var up = upRaw ? mapCoords(upRaw.lat, upRaw.lng, 'qq') : null;
      var itemHTML = '<div class="amap-item-marker">' + mapItemBadgeHTML() + '</div>';
      var phoneHTML = mapPhoneMarkerHTML();
      if (!holder.map || holder.provider !== 'tencent') {
        holder.map = new TMap.Map(el, {
          center: centerPoint,
          zoom: key === 'small' ? 17 : 16,
          pitch: 0,
          rotation: 0,
          zoomControl: false,
          scaleControl: false,
          rotateControl: false,
          compassControl: false,
          baseMap: { type: state.mapLayerKind === 'satellite' ? 'satellite' : 'vector' }
        });
        holder.provider = 'tencent';
        holder.fallback = false;
        holder.tile = null;
        holder.satelliteLayer = null;
        holder.roadLayer = null;
        if (hasFix) holder.marker = tencentHTMLMarker(holder.map, point, itemHTML, 1000);
        holder.coordKey = coordKey;
        if (up) {
          holder.userMarker = tencentHTMLMarker(holder.map, new TMap.LatLng(up.lat, up.lng), phoneHTML, 900);
        }
      } else {
        if (holder.map.resize) holder.map.resize();
        if (!hasFix && holder.marker) {
          if (holder.marker.destroy) holder.marker.destroy();
          else if (holder.marker.setMap) holder.marker.setMap(null);
          holder.marker = null;
        }
        if (hasFix) {
          if (holder.marker) {
            if (holder.marker.setHtml) holder.marker.setHtml(itemHTML);
            if (holder.marker.setPosition) holder.marker.setPosition(point);
          } else {
            holder.marker = tencentHTMLMarker(holder.map, point, itemHTML, 1000);
          }
        }
        if (up) {
          var phonePoint = new TMap.LatLng(up.lat, up.lng);
          if (holder.userMarker) {
            if (holder.userMarker.setHtml) holder.userMarker.setHtml(phoneHTML);
            if (holder.userMarker.setPosition) holder.userMarker.setPosition(phonePoint);
          } else {
            holder.userMarker = tencentHTMLMarker(holder.map, phonePoint, phoneHTML, 900);
          }
        } else if (holder.userMarker) {
          if (holder.userMarker.destroy) holder.userMarker.destroy();
          else if (holder.userMarker.setMap) holder.userMarker.setMap(null);
          holder.userMarker = null;
        }
        if (holder.coordKey !== coordKey) {
          holder.coordKey = coordKey;
          if (holder.map.setCenter) holder.map.setCenter(centerPoint);
        }
      }
    } catch (e) {
      el.innerHTML = '';
      state.leaflet[key] = {};
      syncFallbackMap(id, el);
    }
  }
  function syncFallbackMap(id, el) {
    if (typeof L === 'undefined') {
      el.innerHTML = '<div class="map-placeholder">' + tr('地图加载失败，请联网后重试') + '</div>';
      return;
    }
    var key = id === 'leaflet-map' ? 'small' : 'full';
    var holder = state.leaflet[key];
    var f = state.locatorFix;
    var hasFix = !!(f && f.lat && f.lng);
    var centerBase = mapCenterPoint(hasFix, f);
    var cp = myAmapPoint() || mapCoords(centerBase.lat, centerBase.lng, 'amap');
    var deviceBase = deviceMapPoint(hasFix, f);
    var p = mapCoords(deviceBase.lat, deviceBase.lng, 'amap');
    var coordKey = hasFix ? (p.lat + ',' + p.lng) : 'default';
    var up = userMapPoint();
    var icon = L.divIcon({
      className: 'leaflet-item-icon',
      html: '<div class="leaflet-item-marker">' + mapItemBadgeHTML() + '</div>',
      iconSize: [0, 0],
      iconAnchor: [0, 0]
    });
    var phoneIcon = up ? L.divIcon({
      className: 'leaflet-item-icon',
      html: '<div class="leaflet-item-marker">' + mapPhoneMarkerHTML() + '</div>',
      iconSize: [0, 0],
      iconAnchor: [0, 0]
    }) : null;
    if (!holder.map) {
      holder.fallback = true;
      holder.provider = 'leaflet';
      holder.map = L.map(el, { zoomControl: true, attributionControl: false, preferCanvas: true, minZoom: 3, maxZoom: 18 }).setView([cp.lat, cp.lng], key === 'small' ? 17 : 16);
      holder.tile = L.tileLayer(fallbackTileURL(state.mapLayerKind === 'satellite'),
        { subdomains: '1234', tileSize: 128, zoomOffset: 1, minZoom: 3, maxZoom: 18, maxNativeZoom: 17 }).addTo(holder.map);
      if (hasFix) holder.marker = L.marker([p.lat, p.lng], { icon: icon, keyboard: false, interactive: false, zIndexOffset: 1000 }).addTo(holder.map);
      holder.coordKey = coordKey;
      if (up && phoneIcon) holder.userMarker = L.marker([up.lat, up.lng], { icon: phoneIcon, keyboard: false, interactive: false, zIndexOffset: 900 }).addTo(holder.map);
    } else {
      holder.map.invalidateSize();
      if (!hasFix && holder.marker) { holder.map.removeLayer(holder.marker); holder.marker = null; }
      if (hasFix) {
        if (holder.marker) holder.marker.setIcon(icon);
        else holder.marker = L.marker([p.lat, p.lng], { icon: icon, keyboard: false, interactive: false, zIndexOffset: 1000 }).addTo(holder.map);
      }
      if (up && phoneIcon) {
        if (holder.userMarker) holder.userMarker.setLatLng([up.lat, up.lng]).setIcon(phoneIcon);
        else holder.userMarker = L.marker([up.lat, up.lng], { icon: phoneIcon, keyboard: false, interactive: false, zIndexOffset: 900 }).addTo(holder.map);
      } else if (holder.userMarker) {
        holder.map.removeLayer(holder.userMarker);
        holder.userMarker = null;
      }
      if (holder.coordKey !== coordKey) {
        holder.coordKey = coordKey;
        holder.map.setView([cp.lat, cp.lng], holder.map.getZoom() || 16);
      }
    }
  }
  function deviceMapPoint(hasFix, f) {
    return hasFix ? f : DEFAULT_MAP_POINT;
  }
  function mapCenterPoint(hasFix, f) {
    if (state.myPos && state.myPos.lat && state.myPos.lng) return state.myPos;
    return hasFix ? f : DEFAULT_MAP_POINT;
  }
  function cleanMapLabels(el) {
    if (!el) return;
    function scrub() {
      var nodes = el.querySelectorAll('div,span,p,canvas');
      Array.prototype.forEach.call(nodes, function (n) {
        if (n === el) return;
        var inPin = n.closest && n.closest('.map-phone-pin, .map-item-pin');
        if (inPin) return;
        var cls = String(n.className || '');
        var isPoiClass = /(amap-marker-label|BMap_label|qmap-label|qmap-marker-text|TMap-label|poi-label|map-poi)/i.test(cls);
        if (isPoiClass || /zoom|scale|compass|copyright|logo|anchorBL|ctrl/i.test(cls)) {
          n.style.setProperty('display', 'none', 'important');
          return;
        }
        if (n.children.length) return;
        var t = (n.textContent || '').trim();
        if (!t) return;
        var style = window.getComputedStyle ? window.getComputedStyle(n) : null;
        var color = style ? String(style.color || '') : '';
        var rgb = color.match(/rgba?\((\d+),\s*(\d+),\s*(\d+)/);
        var isBlue = rgb && Number(rgb[3]) > Number(rgb[1]) + 25 && Number(rgb[3]) > Number(rgb[2]) + 10;
        if (t === 'undefined' || /腾讯地图|Tencent|GS\(20\d{2}\)|百度地图|Baidu|米\b|英尺\b/i.test(t) ||
            (isBlue && /号楼|楼|栋|路|街|号|室|小区|花园|店|大厦|park|road|street/i.test(t))) {
          n.style.setProperty('display', 'none', 'important');
        }
      });
    }
    setTimeout(scrub, 400);
    setTimeout(scrub, 1400);
  }
  function baiduTilesReady(el, holder) {
    if (holder && holder.tilesLoaded) return true;
    if (!el) return false;
    var imgs = el.querySelectorAll('img');
    for (var i = 0; i < imgs.length; i++) {
      if (imgs[i].complete && imgs[i].naturalWidth > 50 && imgs[i].naturalHeight > 50) return true;
    }
    var nodes = el.querySelectorAll('div');
    for (var j = 0; j < nodes.length; j++) {
      var bg = '';
      try { bg = window.getComputedStyle ? String(window.getComputedStyle(nodes[j]).backgroundImage || '') : ''; } catch (e) {}
      if (bg && /bdimg\.com|map\.baidu/i.test(bg)) return true;
    }
    return false;
  }
  function showBaiduLoadError(el) {
    if (!el) return;
    el.innerHTML = '<div class="map-error"><div class="map-error-title">百度地图未能加载</div>' +
      '<div class="map-error-text">请在百度地图开放平台 → 应用管理 → 设置 → Referer 白名单 填入 ananpaofu.github.io（不要引号、不要 https://、不要斜杠），保存后重试。</div>' +
      '<div class="map-error-actions">' +
      '<button class="link-btn" data-action="retry-baidu">重试百度地图</button>' +
      '<button class="link-btn ghost" data-action="set-map-provider" data-map="amap">改用高德地图</button>' +
      '</div></div>';
  }
  function showAmapLoadError(el) {
    if (!el || el.getAttribute('data-amap-error') === '1') return;
    el.setAttribute('data-amap-error', '1');
    var box = document.createElement('div');
    box.className = 'map-load-error';
    box.innerHTML = '<b>' + tr('高德地图加载失败') + '</b><span>' + escapeHTML(tr(window.__AMAP_LOAD_ERROR__ || '请检查网络、高德 Key 配置，或把当前域名加入高德控制台的域名白名单')) + '</span>';
    el.appendChild(box);
  }
  function addConfiguredAmapPlaces(holder) {
    if (!holder || !holder.map || holder.placeMarkersAdded) return;
    holder.placeMarkersAdded = true;
    var cfg = window.__AMAP_CONFIG__ || {};
    var places = Array.isArray(cfg.places) ? cfg.places : [];
    places.forEach(function (place) {
      if (!place || !Number(place.lng) || !Number(place.lat)) return;
      var marker = new AMap.Marker({
        position: [Number(place.lng), Number(place.lat)],
        title: String(place.name || tr('地点')),
        anchor: 'bottom-center',
        interactive: true
      });
      holder.map.add(marker);
      bindAmapMarkerInfo(marker, holder, String(place.name || tr('地点')), function () {
        var lines = [];
        if (place.detail) lines.push(String(place.detail));
        lines.push(tr('经度') + '：' + place.lng);
        lines.push(tr('纬度') + '：' + place.lat);
        return lines;
      });
    });
  }
  function bindAmapMarkerInfo(marker, holder, title, getLines) {
    if (!marker || marker.__infoBound) return;
    marker.__infoBound = true;
    marker.on('click', function () {
      var pos = marker.getPosition && marker.getPosition();
      if (!pos) return;
      var lines = getLines ? getLines(pos) : [];
      var content = '<div class="amap-info"><b>' + escapeHTML(title) + '</b>' +
        lines.map(function (line) { return '<span>' + escapeHTML(line) + '</span>'; }).join('') + '</div>';
      var info = new AMap.InfoWindow({ content: content, offset: new AMap.Pixel(0, -36), closeButton: true });
      info.open(holder.map, pos);
    });
  }
  function syncLeafletMap(id) {
    var el = document.getElementById(id);
    if (!el) return;
    var checkKey = id === 'leaflet-map' ? 'small' : 'full';
    var checkHolder = state.leaflet[checkKey];
    if (checkHolder && checkHolder.provider === 'leaflet' && checkHolder.map) {
      syncFallbackMap(id, el);
      return;
    }
    if (state.mapProvider === 'baidu') {
      if (state.baiduFailed) { showBaiduLoadError(el); return; }
      syncBaiduMap(id, el);
      return;
    }
    if (state.mapProvider === 'qq') {
      syncTencentMap(id, el);
      return;
    }
    if (typeof AMap === 'undefined') {
      syncFallbackMap(id, el);
      showAmapLoadError(el);
      return;
    }
    var key = id === 'leaflet-map' ? 'small' : 'full';
    var holder = state.leaflet[key];
    var f = state.locatorFix;
    var hasFix = !!(f && f.lat && f.lng);
    var centerBase = mapCenterPoint(hasFix, f);
    var cp = myAmapPoint() || mapCoords(centerBase.lat, centerBase.lng, 'amap');
    var amapCfg = window.__AMAP_CONFIG__ || {};
    var cfgCenter = amapCfg.defaultCenter && Number(amapCfg.defaultCenter.lng) && Number(amapCfg.defaultCenter.lat)
      ? [Number(amapCfg.defaultCenter.lng), Number(amapCfg.defaultCenter.lat)]
      : null;
    var mapCenter = hasFix || !cfgCenter ? [cp.lng, cp.lat] : cfgCenter;
    var cfgZoom = Number(amapCfg.defaultZoom);
    var deviceBase = deviceMapPoint(hasFix, f);
    var p = mapCoords(deviceBase.lat, deviceBase.lng, 'amap');
    var coordKey = hasFix ? (p.lat + ',' + p.lng) : 'default';
    var content = '<div class="amap-item-marker">' + mapItemBadgeHTML() + '</div>';
    if (!holder.map) {
      holder.provider = 'amap';
      holder.fallback = false;
      holder.map = new AMap.Map(el, {
        center: mapCenter,
        zoom: cfgZoom > 0 ? cfgZoom : (key === 'small' ? 17 : 16),
        viewMode: '2D',
        resizeEnable: true,
        dragEnable: true,
        zoomEnable: true,
        rotateEnable: true,
        mapStyle: 'amap://styles/normal'
      });
      if (holder.map.on) {
        holder.map.on('dragend', function () {
          if (state.guiding && state.navFollowing) {
            state.navFollowing = false;
            refreshNavFullHUD();
          }
        });
      }
      setTimeout(function () {
        if (holder.provider === 'amap' && holder.map && typeof holder.map.resize === 'function') holder.map.resize();
      }, 60);
      if (hasFix) {
        holder.marker = new AMap.Marker({ position: [p.lng, p.lat], content: content, anchor: 'bottom-center', zIndex: 1000, interactive: true });
        holder.map.add(holder.marker);
        bindAmapMarkerInfo(holder.marker, holder, (state.deviceBind && state.deviceBind.itemName) || tr('物品'), function (pos) {
          return [
            tr('设备号') + '：' + ((state.deviceBind && state.deviceBind.device) || '-'),
            tr('纬度') + '：' + (pos.lat != null ? pos.lat.toFixed(6) : ''),
            tr('经度') + '：' + (pos.lng != null ? pos.lng.toFixed(6) : ''),
            tr('我到物品距离') + '：' + (state.locatorDistance == null ? '-' : state.locatorDistance + tr('米'))
          ];
        });
      }
      holder.coordKey = coordKey;
      applyMapLayerFor(key);
    } else {
      holder.map.resize();
      if (!hasFix && holder.marker) { holder.map.remove(holder.marker); holder.marker = null; }
      if (hasFix) {
        if (holder.marker) holder.marker.setContent(content);
        else {
          holder.marker = new AMap.Marker({ position: [p.lng, p.lat], content: content, anchor: 'bottom-center', zIndex: 1000, interactive: true });
          holder.map.add(holder.marker);
          bindAmapMarkerInfo(holder.marker, holder, (state.deviceBind && state.deviceBind.itemName) || tr('物品'), function (pos) {
            return [
              tr('设备号') + '：' + ((state.deviceBind && state.deviceBind.device) || '-'),
              tr('纬度') + '：' + (pos.lat != null ? pos.lat.toFixed(6) : ''),
              tr('经度') + '：' + (pos.lng != null ? pos.lng.toFixed(6) : ''),
              tr('我到物品距离') + '：' + (state.locatorDistance == null ? '-' : state.locatorDistance + tr('米'))
            ];
          });
        }
      }
      if (holder.coordKey !== coordKey) {
        holder.coordKey = coordKey;
        holder.map.setCenter(mapCenter);
      }
    }
    syncAmapLocationObjects(holder);
    syncAmapItemMarkers(holder);
    addConfiguredAmapPlaces(holder);
    updateLocalNavigation(key);
  }
  function clearRouteEndpoints(holder) {
    if (!holder) return;
    (holder.endMarkers || []).forEach(function (m) { try { holder.map && holder.map.remove(m); } catch (e) {} });
    holder.endMarkers = [];
  }
  function clearLocalRouteLines(holder) {
    if (!holder) return;
    var lines = holder.routeLines || (holder.routeLine ? [holder.routeLine] : []);
    lines.forEach(function (line) { try { holder.map && holder.map.remove(line); } catch (e) {} });
    holder.routeLines = [];
    holder.routeLine = null;
    clearRouteEndpoints(holder);
  }
  function drawRouteEndpoints(holder, from, to, name) {
    clearRouteEndpoints(holder);
    if (!holder.map) return;
    var end = new AMap.Marker({
      position: [to.lng, to.lat], title: name,
      content: '<div class="route-end end">' + escapeHTML(name) + '</div>',
      anchor: 'bottom-center', zIndex: 700
    });
    holder.map.add(end);
    holder.endMarkers = [end];
  }
  function drawLocalRouteLines(holder, paths, token) {
    if (token !== holder.routeToken || !state.localNavigating) return;
    clearLocalRouteLines(holder);
    paths.forEach(function (path) {
      if (!path || path.length < 2) return;
      var line = new AMap.Polyline({
        path: path,
        strokeColor: '#2f9c60',
        strokeWeight: 8,
        strokeOpacity: 0.92,
        strokeStyle: 'solid',
        showDir: true,
        zIndex: 500
      });
      holder.map.add(line);
      holder.routeLines.push(line);
    });
    var fits = holder.routeLines.slice();
    if (holder.userMarker) fits.push(holder.userMarker);
    (holder.endMarkers || []).forEach(function (m) { fits.push(m); });
    try { holder.map.setFitView(fits, false, [56, 56, 96, 56]); } catch (e) {}
  }
  var NAV_MODES = {
    walk: { label: '步行', plugin: 'AMap.Walking', cls: 'Walking', uri: 'walk', toast: '高德步行导航已打开' },
    drive: { label: '驾车', plugin: 'AMap.Driving', cls: 'Driving', uri: 'car', toast: '高德驾车导航已打开' },
    ride: { label: '骑行', plugin: 'AMap.Riding', cls: 'Riding', uri: 'ride', toast: '高德骑行导航已打开' }
  };
  function pathPlanarPoint(pt) {
    var lat = Number(pt[1]) || 0, lng = Number(pt[0]) || 0;
    var r = lat * Math.PI / 180;
    return { x: lng * 111320 * Math.cos(r), y: lat * 110540 };
  }
  function projectPointOnSegment(p, a, b) {
    var pp = pathPlanarPoint(p), ap = pathPlanarPoint(a), bp = pathPlanarPoint(b);
    var dx = bp.x - ap.x, dy = bp.y - ap.y;
    var len2 = dx * dx + dy * dy;
    var t = len2 ? Math.max(0, Math.min(1, ((pp.x - ap.x) * dx + (pp.y - ap.y) * dy) / len2)) : 0;
    var px = ap.x + t * dx, py = ap.y + t * dy;
    return { dist: Math.sqrt(Math.pow(pp.x - px, 2) + Math.pow(pp.y - py, 2)), t: t };
  }
  function rebuildGuideSegments() {
    var info = state.routeInfo;
    if (!info || !info.steps || !info.steps.length) {
      state.guideSegments = [];
      state.guideRouteLength = 0;
      return;
    }
    var cumulative = 0;
    state.guideSegments = info.steps.map(function (step) {
      var path = (step.path || []).filter(function (pt) { return Array.isArray(pt) && pt.length > 1; });
      var distance = Number(step.distance) || 0;
      if (!distance && path.length > 1) {
        distance = 0;
        for (var i = 1; i < path.length; i++) distance += distanceMeters(path[i - 1][1], path[i - 1][0], path[i][1], path[i][0]);
      }
      var seg = {
        instruction: step.instruction || '',
        distance: distance,
        path: path,
        start: cumulative,
        end: cumulative + distance
      };
      cumulative += distance;
      return seg;
    });
    state.guideRouteLength = cumulative || Number(info.distance) || 0;
  }
  function updateGuidanceFromLocation() {
    if (!state.guiding || !state.routeInfo) return;
    var me = myAmapPoint();
    if (!me) return;
    var p = [me.lng, me.lat];
    var best = { dist: Infinity, traveled: state.guideTraveled || 0, step: state.guideStepIndex || 0 };
    state.guideSegments.forEach(function (seg, index) {
      var path = seg.path || [];
      if (path.length < 2) return;
      var lengths = [], total = 0;
      for (var j = 1; j < path.length; j++) {
        var len = distanceMeters(path[j - 1][1], path[j - 1][0], path[j][1], path[j][0]);
        lengths.push(len);
        total += len;
      }
      if (!total) return;
      var before = 0;
      for (var k = 0; k < lengths.length; k++) {
        var pr = projectPointOnSegment(p, path[k], path[k + 1]);
        if (pr.dist < best.dist) {
          var along = before + pr.t * lengths[k];
          var scale = seg.distance && total ? seg.distance / total : 1;
          best = {
            dist: pr.dist,
            traveled: seg.start + Math.min(seg.distance || 0, along * scale),
            step: index
          };
        }
        before += lengths[k];
      }
    });
    state.guideTraveled = Math.max(0, Math.min(state.guideRouteLength, best.traveled));
    state.guideRemaining = Math.max(0, state.guideRouteLength - state.guideTraveled);
    state.guideStepIndex = best.step;
    var seg = state.guideSegments[best.step] || null;
    var nextSeg = state.guideSegments[best.step + 1] || null;
    state.guideNextDistance = nextSeg ? Math.max(0, (seg ? seg.end : 0) - state.guideTraveled) : state.guideRemaining;
    state.guideInstruction = nextSeg ? nextSeg.instruction : (seg ? seg.instruction : tr('到达目的地'));
    updateGuidanceVoice();
    if (state.guideRemaining <= 20) { arriveAtDestination(); return; }
    if (best.dist > 100 && Date.now() - (state.guideLastReplan || 0) > 10000) {
      state.guideLastReplan = Date.now();
      state.guideTraveled = 0;
      state.guideStepIndex = 0;
      state.guideSpokenStep = -1;
      state.guideVoiceStage = -1;
      refreshRouteForAll();
      toast('已根据当前位置重新规划路线');
    }
  }
  function guidanceDurationText() {
    var seconds = guidanceRemainingSeconds();
    return seconds ? formatRouteDuration(seconds) : '';
  }
  function playNavBeep() {
    try {
      var AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return;
      var ctx = new AudioCtx();
      if (ctx.state === 'suspended' && ctx.resume) ctx.resume();
      var start = ctx.currentTime + 0.02;
      [0, 0.18].forEach(function (offset, i) {
        var osc = ctx.createOscillator();
        var gain = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(i ? 1046 : 784, start + offset);
        gain.gain.setValueAtTime(0.0001, start + offset);
        gain.gain.exponentialRampToValueAtTime(0.5, start + offset + 0.02);
        gain.gain.exponentialRampToValueAtTime(0.001, start + offset + 0.16);
        osc.connect(gain); gain.connect(ctx.destination);
        osc.start(start + offset); osc.stop(start + offset + 0.18);
      });
    } catch (e) {}
  }
  function speakNavigation(text) {
    if (!state.guideVoiceOn) return;
    try {
      if ('speechSynthesis' in window && window.SpeechSynthesisUtterance) {
        window.speechSynthesis.cancel();
        var u = new window.SpeechSynthesisUtterance(String(text || ''));
        u.lang = 'zh-CN';
        u.volume = 1;
        u.rate = 1;
        var voice = voiceForTone('zh-CN');
        if (voice) u.voice = voice;
        window.speechSynthesis.speak(u);
        return;
      }
    } catch (e) {}
    playNavBeep();
  }
  function updateGuidanceVoice() {
    if (!state.guiding || !state.guideVoiceOn) return;
    var maneuver = guideManeuver(state.guideInstruction);
    var distance = state.guideNextDistance || state.guideRemaining || 0;
    if (state.guideSpokenStep !== state.guideStepIndex) {
      state.guideSpokenStep = state.guideStepIndex;
      state.guideVoiceStage = 0;
      speakNavigation(tr('前方') + formatRouteDistance(distance) + maneuver.label);
      return;
    }
    var stage = distance <= 30 ? 2 : (distance <= 100 ? 1 : 0);
    if (stage > state.guideVoiceStage) {
      state.guideVoiceStage = stage;
      speakNavigation(tr('前方') + formatRouteDistance(distance) + maneuver.label);
    }
  }
  function guidanceHUDHTML() {
    if (!state.guiding) return '';
    var instruction = state.guideInstruction || tr('沿当前道路行驶');
    var near = state.guideNextDistance ? formatRouteDistance(state.guideNextDistance) + tr('后') : '';
    return '<div class="guidance-hud">' +
      '<div class="guidance-arrow">' + navArrowHTML(instruction) + '</div>' +
      '<div class="guidance-main"><b>' + escapeHTML(near + guideManeuver(instruction).label) + '</b>' +
      '<span>' + tr('剩余') + ' ' + formatRouteDistance(state.guideRemaining) + ' · ' + guidanceDurationText() + '</span></div>' +
      '<button data-action="end-guidance">' + tr('结束导航') + '</button></div>';
  }
  function refreshGuidanceHUD() {
    Array.prototype.forEach.call(document.querySelectorAll('.guidance-hud'), function (hud) {
      var wrap = document.createElement('div');
      wrap.innerHTML = guidanceHUDHTML();
      if (wrap.firstChild && hud.parentNode) hud.parentNode.replaceChild(wrap.firstChild, hud);
    });
    refreshNavFullHUD();
  }
  function navFullDynamicHTML() {
    if (!state.guiding) return '';
    var instruction = state.guideInstruction || tr('沿当前道路行驶');
    var maneuver = guideManeuver(instruction);
    var distance = state.guideNextDistance || 0;
    var nextText = distance > 0 ? formatRouteDistance(distance) + tr('后') : tr('即将到达');
    var mode = NAV_MODES[state.navMode] ? state.navMode : 'walk';
    var modeIcon = mode === 'drive' ? '🚗' : (mode === 'ride' ? '🚴' : '🚶');
    var elapsed = state.navStartedAt ? Math.max(0, Math.floor((Date.now() - state.navStartedAt) / 1000)) : 0;
    var elapsedText = ('0' + Math.floor(elapsed / 60)).slice(-2) + ':' + ('0' + (elapsed % 60)).slice(-2);
    var walked = Math.round(state.guideTraveled || 0);
    var target = navTarget();
    var name = target ? target.name : tr('物品');
    var heading = Math.round(state.navHeading || 0);
    var dirName = heading >= 337.5 || heading < 22.5 ? tr('北') : heading < 67.5 ? tr('东北') :
      heading < 112.5 ? tr('东') : heading < 157.5 ? tr('东南') : heading < 202.5 ? tr('南') :
      heading < 247.5 ? tr('西南') : heading < 292.5 ? tr('西') : tr('西北');
    return '<div class="nav-full-top">' +
        '<div class="nav-full-mode">' + modeIcon + '</div>' +
        '<div class="nav-full-turn"><b>' + escapeHTML(nextText + ' ' + maneuver.label) + '</b>' +
          '<span>' + escapeHTML(instruction) + '</span></div>' +
        '<button class="nav-full-mute" data-action="toggle-guide-voice" aria-label="' + tr('语音开关') + '">' +
          (state.guideVoiceOn ? '🔊' : '🔇') + '</button>' +
      '</div>' +
      '<div class="nav-full-stats">' +
        '<div class="nav-full-stat"><b>' + walked + '</b><span>' + tr('已行走(m)') + '</span></div>' +
        '<div class="nav-full-stat"><b>' + elapsedText + '</b><span>' + tr('已用时') + '</span></div>' +
        '<div class="nav-full-stat"><b>' + formatRouteDistance(state.guideRemaining) + '</b><span>' + tr('剩余距离') + '</span></div>' +
        '<div class="nav-full-stat"><b>' + guidanceETAText() + '</b><span>' + tr('预计到达') + '</span></div>' +
      '</div>' +
      '<div class="nav-full-tools">' +
        '<button class="nav-full-tool' + (state.navFollowing && !state.navOverview ? ' active' : '') + '" data-action="nav-recenter" aria-label="' + tr('回到当前位置') + '">' +
          '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="4"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3"/></svg></button>' +
        '<button class="nav-full-tool' + (state.navOverview ? ' active' : '') + '" data-action="nav-overview" aria-label="' + tr('路线全览') + '">' +
          '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M8 3H3v5M16 3h5v5M8 21H3v-5M16 21h5v-5"/></svg></button>' +
      '</div>' +
      '<div class="nav-full-goal">' + escapeHTML(tr('导航目标') + ' · ' + name + ' · ' + tr('朝向') + dirName) + '</div>' +
      '<div class="nav-full-bottom">' +
        '<button class="nav-full-exit" data-action="end-guidance">' + tr('退出') + '</button>' +
        (state.navFollowing || state.navOverview
          ? '<div class="nav-full-summary">' +
              '<b>' + escapeHTML(state.navOverview
                ? (guidanceDurationText() || '--')
                : (formatRouteDistance(state.guideRemaining) + ' ' + (guidanceDurationText() || '--'))) + '</b>' +
              '<span>' + escapeHTML(state.navOverview
                ? (formatRouteDistance(state.guideRemaining) + ' · ' + tr('预计') + guidanceETAText() + tr('到达'))
                : (tr('预计') + guidanceETAText() + tr('到达'))) + '</span></div>'
          : '<button class="nav-full-continue" data-action="nav-recenter">' + tr('继续导航') + '</button>') +
        '<button class="nav-full-overview' + (state.navOverview ? ' active' : '') + '" data-action="nav-overview">' +
          (state.navOverview ? tr('取消全览') : tr('全览')) + '</button>' +
      '</div>';
  }
  function navFullHTML() {
    return '<div class="nav-full-overlay">' +
      '<div class="nav-full-map" id="leaflet-map-full"></div>' +
      '<div class="nav-full-dynamic">' + navFullDynamicHTML() + '</div>' +
    '</div>';
  }
  function refreshNavFullHUD() {
    var dyn = document.querySelector('.nav-full-dynamic');
    if (!dyn) return;
    dyn.innerHTML = navFullDynamicHTML();
  }
  function navPlanCardHTML() {
    var info = state.routeInfo;
    var mode = NAV_MODES[state.navMode] ? state.navMode : 'walk';
    var modeButtons = ['walk', 'drive', 'ride'].map(function (key) {
      return '<button data-action="set-nav-mode" data-mode="' + key + '" class="' + (key === mode ? 'active' : '') + '">' + tr(NAV_MODES[key].label) + '</button>';
    }).join('');
    var meta = info ? formatRouteDistance(info.distance) + ' · ' + formatRouteDuration(info.duration) : tr('正在规划真实路线…');
    return '<div class="nav-plan-modes">' + modeButtons + '</div>' +
      '<div class="nav-plan-meta">' + escapeHTML(meta) + '</div>' +
      '<button class="nav-plan-start" data-action="start-guidance"' + (info ? '' : ' disabled') + '>' + tr('开始导航') + '</button>';
  }
  function navPlanHTML() {
    var target = navTarget();
    if (!target) {
      return '<div class="nav-plan-overlay"><div class="nav-plan-empty">' +
        '<div class="nav-plan-empty-icon">📍</div><b>' + tr('暂无可导航的设备') + '</b>' +
        '<p>' + tr('请先绑定设备并刷新物品位置，再开始导航。') + '</p>' +
        '<button class="nav-plan-primary" data-action="close-overlay">' + tr('返回') + '</button>' +
        '</div></div>';
    }
    return '<div class="nav-plan-overlay">' +
      '<div class="nav-plan-map" id="leaflet-map-full"></div>' +
      '<div class="nav-plan-top">' +
        '<button class="nav-plan-back" data-action="close-overlay" aria-label="' + tr('返回') + '">‹</button>' +
        '<div class="nav-plan-title"><b>' + escapeHTML(target.name) + '</b><span>' + tr('已绑定设备') + '</span></div>' +
        '<button class="nav-plan-tool" data-action="nav-recenter" aria-label="' + tr('回到当前位置') + '">◎</button>' +
      '</div>' +
      '<div class="nav-plan-card" id="nav-plan-card">' + navPlanCardHTML() + '</div>' +
    '</div>';
  }
  function refreshNavPlanCard() {
    var card = document.getElementById('nav-plan-card');
    if (card) card.innerHTML = navPlanCardHTML();
  }
  function centerGuidanceMap() {
    if (!state.guiding || !state.navFollowing) return;
    var me = myAmapPoint();
    if (!me) return;
    ['small', 'full'].forEach(function (key) {
      var h = state.leaflet[key];
      if (!h || !h.map || typeof h.map.getCenter !== 'function') return;
      var c = h.map.getCenter();
      var d = c ? distanceMeters(me.lat, me.lng, c.lat, c.lng) : 9999;
      if (d > 120) {
        try { h.map.setCenter([me.lng, me.lat]); h.map.setZoom(17); } catch (e) {}
      }
    });
  }
  function startHeadingWatch() {
    if (state.navHeadingWatch) return;
    function onOrient(e) {
      var h = null;
      if (e && typeof e.webkitCompassHeading === 'number') h = e.webkitCompassHeading;
      else if (e && typeof e.alpha === 'number') h = 360 - e.alpha;
      if (h == null || !isFinite(h)) return;
      state.navHeading = ((h % 360) + 360) % 360;
      updateHeadingVisual();
    }
    try { window.addEventListener('deviceorientation', onOrient, true); state.navHeadingWatch = onOrient; } catch (e) {}
  }
  function stopHeadingWatch() {
    if (!state.navHeadingWatch) return;
    try { window.removeEventListener('deviceorientation', state.navHeadingWatch, true); } catch (e) {}
    state.navHeadingWatch = null;
  }
  function updateHeadingVisual() {
    var deg = Math.round(state.navHeading || 0) + 'deg';
    Array.prototype.forEach.call(document.querySelectorAll('.nav-user-dot'), function (dot) {
      dot.style.setProperty('--nav-heading', deg);
    });
  }
  function clearNavStraightLine() {
    ['small', 'full'].forEach(function (key) {
      var h = state.leaflet[key];
      if (h && h.navStraight && h.map) { try { h.map.remove(h.navStraight); } catch (e) {} }
      if (h) h.navStraight = null;
    });
  }
  function updateNavStraightLine() {
    if (!state.guiding) return;
    var me = myAmapPoint();
    var target = navTarget();
    if (!me || !target || typeof AMap === 'undefined' || !AMap.Polyline) return;
    var t = target.coordType === 'gcj02'
      ? { lat: Number(target.point.lat), lng: Number(target.point.lng) }
      : mapCoords(target.point.lat, target.point.lng, 'amap');
    ['small', 'full'].forEach(function (key) {
      var h = state.leaflet[key];
      if (!h || !h.map || h.provider !== 'amap') return;
      if (h.navStraight) { try { h.map.remove(h.navStraight); } catch (e) {} h.navStraight = null; }
      try {
        h.navStraight = new AMap.Polyline({
          path: [[me.lng, me.lat], [t.lng, t.lat]],
          strokeColor: '#e85555', strokeWeight: 3, strokeOpacity: 0.85,
          strokeStyle: 'dashed', zIndex: 450
        });
        h.map.add(h.navStraight);
      } catch (e) {}
    });
  }
  function startGuidance() {
    if (!state.routeInfo || !state.myPos) { toast('请先刷新位置并规划路线'); return; }
    rebuildGuideSegments();
    if (!state.guideSegments.length) { toast('路线尚未规划完成'); return; }
    state.guiding = true;
    state.guideTraveled = 0;
    state.guideStepIndex = 0;
    state.guideSpokenStep = -1;
    state.guideVoiceStage = -1;
    state.guideLastStep = -1;
    state.guideLastReplan = 0;
    state.navFollowing = true;
    state.navOverview = false;
    state.navStartedAt = Date.now();
    state.overlay = { type: 'navFull' };
    startAmapLocationWatch();
    startHeadingWatch();
    updateGuidanceFromLocation();
    if (state.guideTimer == null) {
      state.guideTimer = setInterval(function () {
        updateGuidanceFromLocation();
        refreshGuidanceHUD();
        updateNavStraightLine();
        centerGuidanceMap();
      }, 1000);
    }
    render();
    setTimeout(updateNavStraightLine, 120);
    speakNavigation(tr('开始导航') + tr('前方') + formatRouteDistance(state.guideNextDistance || 0) + guideManeuver(state.guideInstruction).label);
  }
  function stopGuidance(doRender) {
    if (state.guideTimer != null) { clearInterval(state.guideTimer); state.guideTimer = null; }
    state.guiding = false;
    state.guideSegments = [];
    state.guideRouteLength = 0;
    state.guideTraveled = 0;
    state.guideRemaining = 0;
    state.guideNextDistance = 0;
    state.guideStepIndex = 0;
    state.guideLastStep = -1;
    state.guideSpokenStep = -1;
    state.guideVoiceStage = -1;
    state.navStartedAt = 0;
    state.navOverview = false;
    stopHeadingWatch();
    clearNavStraightLine();
    ['small', 'full'].forEach(function (key) {
      var h = state.leaflet[key];
      if (h && h.userMarker && h.userMarker.setContent) {
        try { h.userMarker.setContent('<div class="amap-user-dot"><span></span></div>'); } catch (e) {}
      }
    });
    try { if (window.speechSynthesis) window.speechSynthesis.cancel(); } catch (e) {}
    if (doRender) render();
  }
  function arriveAtDestination() {
    stopGuidance(false);
    state.localNavigating = false;
    state.navItemId = null;
    state.routeInfo = null;
    state.overlay = null;
    stopAmapLocationWatch();
    render();
    speakNavigation(tr('您已到达目的地'));
    toast('已到达目的地');
  }
  function refreshRouteBar() {
    Array.prototype.forEach.call(document.querySelectorAll('.route-bar'), function (bar) {
      var wrap = document.createElement('div');
      wrap.innerHTML = routeBarHTML();
      if (wrap.firstChild && bar.parentNode) bar.parentNode.replaceChild(wrap.firstChild, bar);
    });
    refreshNavPlanCard();
  }
  function refreshRouteForAll() {
    ['small', 'full'].forEach(function (key) {
      var h = state.leaflet[key];
      if (h && h.map) { h.routeKey = ''; updateLocalNavigation(key); }
    });
  }
  function updateLocalNavigation(key) {
    var holder = state.leaflet && state.leaflet[key];
    if (!holder || !holder.map || holder.provider !== 'amap') return;
    if (!state.localNavigating) {
      clearLocalRouteLines(holder);
      holder.routeKey = '';
      return;
    }
    var target = navTarget();
    var u = state.myPos;
    if (!target || !u || typeof AMap === 'undefined' || !AMap.Polyline) {
      clearLocalRouteLines(holder);
      holder.routeKey = '';
      return;
    }
    var from = myAmapPoint();
    if (!from) return;
    var to = target.coordType === 'gcj02'
      ? { lat: Number(target.point.lat), lng: Number(target.point.lng) }
      : mapCoords(target.point.lat, target.point.lng, 'amap');
    var mode = NAV_MODES[state.navMode] ? state.navMode : 'walk';
    var routeKey = [from.lng, from.lat, to.lng, to.lat, mode].join('|');
    if (holder.routeKey === routeKey && holder.routeLines && holder.routeLines.length) return;
    holder.routeKey = routeKey;
    holder.routeToken = (holder.routeToken || 0) + 1;
    var token = holder.routeToken;
    clearLocalRouteLines(holder);
    var fail = function () {
      if (token !== holder.routeToken || !state.localNavigating) return;
      clearLocalRouteLines(holder);
      holder.routeKey = '';
      toast('高德' + NAV_MODES[mode].label + '路线规划失败，请检查网络');
      refreshRouteBar();
    };
    var run = function () {
      if (token !== holder.routeToken || !state.localNavigating) return;
      var ModeClass = AMap[NAV_MODES[mode].cls];
      if (!ModeClass) { fail(); return; }
      try {
        var dir = new ModeClass({});
        dir.search([from.lng, from.lat], [to.lng, to.lat], function (status, result) {
          if (status === 'complete' && result && result.routes && result.routes[0] && result.routes[0].steps) {
            var stepPaths = (result.routes[0].steps || []).map(function (step) {
              return (step.path || []).map(function (pt) {
                return [pt.lng != null ? pt.lng : pt[0], pt.lat != null ? pt.lat : pt[1]];
              });
            });
            var paths = stepPaths.filter(function (path) { return path.length > 1; });
            if (paths.length) {
              var route = result.routes[0];
              state.routeInfo = {
                distance: route.distance,
                duration: route.duration != null ? route.duration : route.time,
                steps: (route.steps || []).map(function (s, i) {
                  return {
                    instruction: s.instruction || '',
                    distance: s.distance,
                    duration: s.duration != null ? s.duration : s.time,
                    path: stepPaths[i] || []
                  };
                })
              };
              if (state.guiding) rebuildGuideSegments();
              drawLocalRouteLines(holder, paths, token);
              drawRouteEndpoints(holder, from, to, target.name);
              refreshRouteBar();
              return;
            }
          }
          fail();
        });
      } catch (e) { fail(); }
    };
    if (AMap.plugin) AMap.plugin(NAV_MODES[mode].plugin, run); else run();
  }
  function amapLiveNavURL() {
    var me = myAmapPoint();
    var target = navTarget();
    if (!me || !target) return '';
    var t = target.coordType === 'gcj02'
      ? { lat: Number(target.point.lat), lng: Number(target.point.lng) }
      : mapCoords(target.point.lat, target.point.lng, 'amap');
    var mode = NAV_MODES[state.navMode] ? state.navMode : 'walk';
    return 'https://uri.amap.com/navigation?from=' + me.lng + ',' + me.lat + ',' + encodeURIComponent('我的位置') +
      '&to=' + t.lng + ',' + t.lat + ',' + encodeURIComponent(target.name || tr('物品')) +
      '&mode=' + NAV_MODES[mode].uri + '&src=organizer&callnative=1';
  }
  function openAmapLiveNav() {
    var url = amapLiveNavURL();
    if (!url) { toast('请先刷新位置并选择物品'); return; }
    var mode = NAV_MODES[state.navMode] ? state.navMode : 'walk';
    if (typeof window !== 'undefined' && window.location) window.location.href = url;
    toast(NAV_MODES[mode].toast);
  }
  function clearDeviceBinding() {
    state.deviceBind = null;
    state.deviceVerified = false;
    state.deviceShareCode = '';
    state.deviceApi = '';
    state.bindDraft = null;
    state.locatorShare = '';
    state.locatorFix = null;
    state.locatorLoading = false;
    state.locatorAutoTried = false;
    state.locatorDistance = null;
    state.localNavigating = false;
    state.navItemId = null;
    state.routeInfo = null;
    stopGuidance();
    stopAmapLocationWatch();
    state.locatingMe = false;
    state.myPos = null;
    state.myGeoAccuracy = null;
    state.myGeoStatus = 'idle';
    state.myGeoAutoTried = false;
    state.link.mapExpanded = false;
    state.leaveAlertTriggered = false;
    state.deleteMode = false;
    state.selectedDevices = {};
    state.deviceCollapsed = false;
    stopLeaveAlertWatch();
    try {
      localStorage.removeItem(DEVICE_BIND_KEY);
      localStorage.removeItem(DEVICE_API_KEY);
      localStorage.removeItem(LOCATOR_KEY);
    } catch (e) {}
    render();
    toast('绑定已删除');
  }
  function deviceBatteryText() {
    var raw = state.locatorFix && state.locatorFix.battery;
    if (raw === '' || raw == null) return '电量 --';
    var n = Number(raw);
    if (isFinite(n)) return '电量 ' + Math.max(0, Math.min(100, Math.round(n))) + '%';
    return '电量 ' + String(raw);
  }
  function deviceOnlineInfo() {
    var f = state.locatorFix;
    if (!f) return { online: false, label: tr('离线') };
    var ts = Number(f.reportTime || f.time);
    if (!isFinite(ts) || ts <= 0) return { online: false, label: tr('离线') };
    var age = Date.now() - (ts < 1e12 ? ts * 1000 : ts);
    return age <= 10 * 60 * 1000 ? { online: true, label: tr('在线') } : { online: false, label: tr('离线') };
  }
  function formatRouteDistance(m) {
    var n = Math.max(0, Math.round(Number(m) || 0));
    return n >= 1000 ? (n / 1000).toFixed(1) + tr('公里') : n + tr('米');
  }
  function formatRouteDuration(sec) {
    var n = Math.max(1, Math.round((Number(sec) || 0) / 60));
    return n + tr('分钟');
  }
  function navArrowHTML(text) {
    return guideManeuver(text).arrow;
  }
  function guideManeuver(instruction) {
    var t = String(instruction || '');
    if (/掉头|调头|u-?turn/i.test(t)) return { label: tr('掉头'), arrow: '⤶' };
    if (/左转|向左|左拐|turn left/i.test(t)) return { label: tr('左转'), arrow: '↰' };
    if (/右转|向右|右拐|turn right/i.test(t)) return { label: tr('右转'), arrow: '↱' };
    if (/直行|straight/i.test(t)) return { label: tr('直行'), arrow: '↑' };
    if (/到达|终点|destination|arrive/i.test(t)) return { label: tr('到达目的地'), arrow: '⚑' };
    return { label: tr('继续前行'), arrow: '➤' };
  }
  function guidanceRemainingSeconds() {
    var info = state.routeInfo;
    if (!info || !info.distance) return 0;
    var ratio = Math.max(0, Math.min(1, state.guideRemaining / Number(info.distance)));
    return Math.round((Number(info.duration) || 0) * ratio);
  }
  function guidanceETAText() {
    var seconds = guidanceRemainingSeconds();
    if (!seconds) return '--:--';
    var d = new Date(Date.now() + seconds * 1000);
    return ('0' + d.getHours()).slice(-2) + ':' + ('0' + d.getMinutes()).slice(-2);
  }
  function navBannerHTML() {
    var info = state.routeInfo;
    var step = info && info.steps && info.steps.length ? info.steps[0] : null;
    var instruction = step ? step.instruction : tr('正在规划真实路线…');
    var near = step && step.distance ? formatRouteDistance(step.distance) : tr('正在规划真实路线…');
    return '<div class="nav-banner">' +
      '<div class="nav-arrow">' + navArrowHTML(instruction) + '</div>' +
      '<div class="nav-next"><b>' + escapeHTML(near) + '</b><span>' + escapeHTML(instruction) + '</span></div>' +
      '<div class="nav-meta">' + (info ? tr('剩余') + ' ' + formatRouteDistance(info.distance) + '<br>' + formatRouteDuration(info.duration) : '') + '</div>' +
      '</div>';
  }
  function routeBarHTML() {
    if (!state.localNavigating) return '';
    var info = state.routeInfo;
    var target = navTarget();
    var name = target ? target.name : tr('物品');
    var meta = info ? formatRouteDistance(info.distance) + ' · ' + formatRouteDuration(info.duration) : tr('正在规划真实路线…');
    var mode = NAV_MODES[state.navMode] ? state.navMode : 'walk';
    var modeButtons = ['walk', 'drive', 'ride'].map(function (key) {
      return '<button data-action="set-nav-mode" data-mode="' + key + '" class="' + (key === mode ? 'active' : '') + '">' + tr(NAV_MODES[key].label) + '</button>';
    }).join('');
    var startLabel = state.guiding ? tr('导航中') : tr('开始导航');
    var startButton = '<button class="route-start" data-action="start-guidance"' + (info ? '' : ' disabled') + '>' + startLabel + '</button>';
    return '<div class="route-bar">' +
      '<div class="route-bar-head"><span class="route-bar-icon">🧭</span>' +
      '<span class="route-bar-main"><b>' + escapeHTML(name) + '</b><span>' + escapeHTML(meta) + '</span></span>' +
      '<button data-action="nav-overview">' + tr('全览') + '</button>' +
      '<button class="route-stop" data-action="stop-local-nav">' + tr('结束导航') + '</button></div>' +
      '<div class="route-bar-modes">' + modeButtons + startButton + '</div></div>';
  }
  function routePanelHTML(id) {
    if (!state.localNavigating) return '';
    var panelId = id || 'route-panel';
    var info = state.routeInfo;
    if (!info) {
      return '<div class="route-panel" id="' + panelId + '"><div class="route-panel-head"><b>' + tr('本地导航路线') + '</b></div>' +
        '<div class="route-panel-tip">' + tr('正在规划真实路线…') + '</div></div>';
    }
    var steps = (info.steps || []).slice(0, 3).map(function (s, i) {
      return '<div class="route-step"><span>' + (i + 1) + '</span>' + escapeHTML(s) + '</div>';
    }).join('');
    return '<div class="route-panel" id="' + panelId + '"><div class="route-panel-head"><b>' + tr('本地导航路线') + '</b>' +
      '<button data-action="stop-local-nav">✕</button></div>' +
      '<div class="route-panel-meta">' + tr('全程') + ' ' + formatRouteDistance(info.distance) + ' · ' + tr('约') + ' ' + formatRouteDuration(info.duration) + '</div>' +
      '<div class="route-steps">' + (steps || '<div class="route-panel-tip">' + tr('路线已显示在地图上') + '</div>') + '</div></div>';
  }
  function renderRoutePanel() {
    ['route-panel', 'route-panel-full'].forEach(function (id) {
      var box = document.getElementById(id);
      if (!box) return;
      var wrap = document.createElement('div');
      wrap.innerHTML = routePanelHTML(id);
      var next = wrap.firstChild;
      if (next) {
        box.parentNode.replaceChild(next, box);
        applyI18n(next);
      } else if (box.parentNode) {
        box.parentNode.removeChild(box);
      }
    });
  }
  function linkHTML() {
    var zeroDistance = state.locatorDistance === 0;
    var mapInner = '<div class="leaflet-map' + (zeroDistance ? ' map-zero' : '') + '" id="leaflet-map"></div>' + mapLayerSwitchHTML() +
      '<button class="map-locate-btn" data-action="locate-me" aria-label="' + tr('回到当前位置') + '">◎</button>';
    return '<div class="page link-page">' +
      '<div class="link-map-full">' +
        mapInner +
        '<div class="map-actions">' +
          '<button class="map-primary" data-action="refresh-locator">' + tr('刷新位置') + '</button>' +
          '<button class="map-ghost" data-action="item-navigation">' + tr('物品导航') + '</button>' +
        '</div>' +
        '<div class="map-status">' + escapeHTML(locationStatusText()) + locationActionHTML() + '</div>' +
        '<button class="device-drawer-handle" data-action="open-device-sheet">' +
          '<span class="drawer-grab"></span><span>' + tr('设备') + '</span>' +
        '</button>' +
      '</div>' +
    '</div>';
  }
  function deviceSheetHTML() {
    var bound = !!(state.deviceBind && state.deviceVerified && state.deviceBind.deviceNo && state.deviceBind.itemName);
    var bind = state.deviceBind || {};
    var deviceName = bind.itemName || tr('物品');
    var deviceSub = bind.deviceNo ? tr('设备') + ' ' + bind.deviceNo + ' · ' + tr('已绑定') : tr('尚未绑定设备');
    var deviceIcon = bind.photo
      ? '<img src="' + escapeHTML(bind.photo) + '" alt="">'
      : escapeHTML(state.link.icon || '🐱');
    var deviceSelected = !!(state.deleteMode && state.selectedDevices[bind.deviceNo]);
    var onlineInfo = deviceOnlineInfo();
    var onlineBadge = '<span class="online' + (onlineInfo.online ? '' : ' offline') + '">' + escapeHTML(onlineInfo.label) + '</span>';
    var motion = state.locatorFix && (Number(state.locatorFix.speed) || 0) > 0 ? '移动中' : '静止';
    var mapInfo = !bound ? '<div class="muted small">' + tr('绑定设备后显示实时位置') + '</div>' :
      (state.locatorLoading ? tr('正在读取位置…') :
      (state.locatorFix
        ? '<div>' + tr('纬度') + ' <b>' + state.locatorFix.lat + '</b> · ' + tr('经度') + ' <b>' + state.locatorFix.lng + '</b></div>' +
          '<div class="muted small">' + tr('定位时间：') + escapeHTML(locatorTimeText(state.locatorFix.time)) +
          (state.locatorFix.reportTime ? ' · ' + tr('上报时间：') + escapeHTML(locatorTimeText(state.locatorFix.reportTime)) : '') + '</div>' +
          (state.locatorDistance != null ? '<div class="muted small">' + tr('我到物品距离：约 ') + '<b>' + distanceText(state.locatorDistance) + '</b> · ' + tr(motion) + '</div>' : '')
        : '<div class="muted small">' + tr('正在读取位置…') + '</div>'));
    var deviceTools = '<span class="device-tools">' +
      (state.deleteMode
        ? '<button class="add-device" data-action="select-all-device">' + tr('全选') + '</button>' +
          '<button class="add-device" data-action="cancel-delete-mode">' + tr('取消') + '</button>' +
          '<button class="add-device danger" data-action="confirm-delete-device">' + tr('完成') + '</button>'
        : '<button class="add-device danger" data-action="enter-delete-mode">' + tr('删除绑定') + '</button>') +
      '</span>';
    var deviceCardHTML = (!bound || state.deviceCollapsed) ? '' :
      '<div class="link-card device-card">' +
        '<div class="device-top">' +
          (state.deleteMode ? '<span class="device-select-circle' + (deviceSelected ? ' selected' : '') + '" data-action="toggle-device-select"></span>' : '') +
          '<div class="device-icon" data-action="pick-device-icon">' + deviceIcon + '</div>' +
          '<div class="device-main"><div class="device-title-row"><div class="bold">' + escapeHTML(deviceName) + '</div>' + onlineBadge + '</div><div class="muted small">' + escapeHTML(deviceSub) + '</div></div>' +
          '<span class="battery-chip">🔋 ' + deviceBatteryText() + '</span></div>' +
        '<div class="device-actions">' +
          '<button data-action="find-me">查找位置</button>' +
          '<button data-action="pick-device-icon">选择图案</button>' +
          '<button data-action="edit-bind">' + tr('修改绑定') + '</button>' +
          '<button class="leave-alert-btn' + (state.leaveAlertEnabled ? ' active' : '') + '" data-action="toggle-leave-alert">' + tr('离开提醒') + '</button>' +
        '</div>' +
      '</div>';
    var bindCardHTML = bound ? '' : '<div class="link-card bind-card">' +
      '<div class="muted small">' + tr('绑定后显示物品实时位置和距离') + '</div>' +
      '<button class="link-btn" data-action="new-bind">' + tr('新建绑定') + '</button>' +
    '</div>';
    var leaveBanner = state.leaveAlertTriggered
      ? '<div class="leave-alert-banner">' + tr('⚠ 离开提醒') + ': ' + escapeHTML(deviceName) + tr(' 距离手机已超过 60 米') + '</div>'
      : '';
    return '<div class="sheet-mask show" data-action="close-sheet"></div>' +
      '<div class="sheet show device-sheet"><div class="sheet-handle"></div>' +
      '<div class="sheet-head"><h2>' + tr('设备') + '</h2>' + (bound ? deviceTools : '') +
      '<button class="sheet-close" data-action="close-sheet">✕</button></div>' +
      '<div class="device-sheet-body">' + leaveBanner + mapInfo + deviceCardHTML + bindCardHTML + '</div></div>';
  }

  /* ---------------- 声音 ---------------- */
  function soundScopePref(name, ensure) {
    var n = String(name == null ? (state.soundScopeItem || '') : name).trim();
    if (!n) return null;
    var p = state.pref || DEFAULT_PREF;
    if (!p.soundItems) p.soundItems = {};
    if (!p.soundItems[n] && ensure) p.soundItems[n] = {};
    return p.soundItems[n] || null;
  }
  function soundField(key) {
    return ({ wake: 'soundWakeWord', reply: 'soundReply', welcome: 'soundWelcome',
      exit: 'soundExit', voice: 'soundVoice', lang: 'soundLang' })[key] || '';
  }
  function soundListField(key) {
    return key === 'wake' ? 'soundWakeWords' : (key === 'reply' ? 'soundReplies' : '');
  }
  function soundScopedValue(key, fallback, name) {
    var sp = soundScopePref(name, false);
    if (sp && sp[key] != null && String(sp[key]).trim() !== '') return sp[key];
    var p = state.pref || DEFAULT_PREF;
    if (p[key] != null && String(p[key]).trim() !== '') return p[key];
    return fallback;
  }
  function soundScopedList(key, fallback, name) {
    var sp = soundScopePref(name, false);
    if (sp && Array.isArray(sp[key]) && sp[key].length) return sp[key];
    var p = state.pref || DEFAULT_PREF;
    if (Array.isArray(p[key]) && p[key].length) return p[key];
    return fallback || [];
  }
  function soundHTML() {
    var last = String((state.pref && state.pref.lastCallItem) || '');
    var names = (state.pref && state.pref.soundItemNames) || [];
    var savedRows = names.length ? '<div class="link-card sound-card sound-items">' +
      '<div class="sound-preset-title">' + tr('已保存物品 · 可独立自定义') + '</div>' +
      names.map(function (n) {
        return '<div class="sound-item-row"><span class="sound-item-name">' + escapeHTML(n) + '</span>' +
          '<button class="link-btn small ghost" data-action="call-item-by-name" data-name="' + escapeHTML(n) + '">' + tr('呼唤') + '</button>' +
          '<button class="link-btn small ghost" data-action="customize-sound-item" data-name="' + escapeHTML(n) + '">' + tr('自定义') + '</button></div>';
      }).join('') + '</div>' : '';
    return '<div class="page sound-page">' +
      '<div class="link-card sound-card">' +
        '<div class="sound-card-title">' + tr('呼唤物品') + '</div>' +
        '<div class="sound-input-row">' +
          '<input class="form-input" id="sound-item-name" value="' + escapeHTML(last) + '" placeholder="' + tr('例如：水杯、防晒霜') + '">' +
          '<button class="link-btn small" data-action="save-call-item">' + tr('保存') + '</button>' +
        '</div>' +
        '<div class="sound-btn-row three">' +
          '<button class="link-btn" data-action="call-item">' + tr('点击呼唤') + '</button>' +
          '<button class="link-btn ghost" data-action="voice-call">' + tr('语音呼唤') + '</button>' +
          '<button class="link-btn ghost" data-action="open-sound-settings">' + tr('自定义') + '</button>' +
        '</div>' +
        '<div class="sound-btn-row"><button class="link-btn" data-action="call-phone">' + tr('呼叫手机') + '</button></div>' +
        '<div class="sound-status" id="sound-status">' + tr('说“寻迹寻迹”唤醒，再说“帮我找手机”') + '</div>' +
      '</div>' +
      savedRows +
      btCardHTML() +
    '</div>';
  }
  function saveCallItem() {
    var input = $('#sound-item-name');
    var v = input ? String(input.value || '').trim() : '';
    if (!v) { toast('请先输入物品名称'); return; }
    state.pref.lastCallItem = v;
    if (!state.pref.soundItemNames) state.pref.soundItemNames = [];
    if (!state.pref.soundItems) state.pref.soundItems = {};
    if (state.pref.soundItemNames.indexOf(v) < 0) state.pref.soundItemNames.push(v);
    savePref();
    setSoundStatus(tr('已保存') + ': ' + v);
    toast('已保存物品名称');
  }
  function setSoundStatus(msg) {
    var el = $('#sound-status');
    if (el) el.textContent = tr(msg);
    if (state.callPopup) {
      state.callPopup.status = String(msg || '');
      renderCallPopup();
    }
  }
  function renderCallPopup() {
    var root = $('#overlay-root');
    if (!root) return;
    var old = $('#call-popup');
    if (old) old.remove();
    if (!state.callPopup) return;
    var p = state.callPopup;
    var box = document.createElement('div');
    box.className = 'call-popup';
    box.id = 'call-popup';
    box.innerHTML = '<div class="call-popup-ring"><span>📞</span></div>' +
      '<div class="call-popup-main"><div class="call-popup-title">' + escapeHTML(tr('呼唤中')) + '</div>' +
      '<div class="call-popup-name">' + escapeHTML(tr(p.name || tr('物品'))) + '</div>' +
      '<div class="call-popup-status">' + escapeHTML(tr(p.status || tr('响铃中…'))) + '</div></div>' +
      '<button class="call-popup-close" data-action="close-call-popup" aria-label="' + escapeHTML(tr('取消呼叫')) + '">✕</button>';
    root.appendChild(box);
    applyI18n(box);
  }
  function showCallPopup(name, status, persistent) {
    if (state.callPopupTimer) { clearTimeout(state.callPopupTimer); state.callPopupTimer = null; }
    state.callPopup = { name: String(name || ''), status: String(status || tr('响铃中…')) };
    renderCallPopup();
    if (!persistent) state.callPopupTimer = setTimeout(hideCallPopup, 6500);
  }
  function hideCallPopup() {
    if (state.callPopupTimer) { clearTimeout(state.callPopupTimer); state.callPopupTimer = null; }
    state.callPopup = null;
    renderCallPopup();
  }
  function soundReplyText(name) {
    var tpl = tr(String(soundScopedValue('soundReply', DEFAULT_PREF.soundReply, name) || DEFAULT_PREF.soundReply));
    return tpl.replace(/\{物品\}/g, name || tr('物品')).replace(/\{item\}/g, name || tr('物品'));
  }
  function playBeepFallback(name, reply) {
    try {
      var AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) { setSoundStatus('当前浏览器不支持发声，请换用手机浏览器'); return; }
      var ctx = new AudioCtx();
      if (ctx.state === 'suspended' && ctx.resume) ctx.resume();
      var start = ctx.currentTime + 0.02;
      [0, 0.24, 0.48, 0.72, 0.96].forEach(function (offset, i) {
        var osc = ctx.createOscillator();
        var gain = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(i % 2 ? 1180 : 880, start + offset);
        gain.gain.setValueAtTime(0.0001, start + offset);
        gain.gain.exponentialRampToValueAtTime(0.9, start + offset + 0.02);
        gain.gain.exponentialRampToValueAtTime(0.001, start + offset + 0.2);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(start + offset);
        osc.stop(start + offset + 0.22);
      });
      setSoundStatus(tr('已发出提示音：') + (reply || name));
    } catch (e) {
      setSoundStatus('发声失败，请检查浏览器声音权限');
    }
  }
  function soundLangValue(name) {
    var v = soundScopedValue('soundLang', DEFAULT_PREF.soundLang, name);
    if (v === 'en-US') return 'en-US';
    if (v === 'zh-TW') return 'zh-TW';
    if (v === 'auto') return '';
    return 'zh-CN';
  }
  function voiceForTone(lang, name) {
    try {
      var voices = window.speechSynthesis && window.speechSynthesis.getVoices ? window.speechSynthesis.getVoices() : [];
      var tone = soundScopedValue('soundVoice', DEFAULT_PREF.soundVoice, name) || 'default';
      if (tone === 'default' || !voices.length) return null;
      var prefix = (lang || 'zh').slice(0, 2).toLowerCase();
      var list = voices.filter(function (v) { return (v.lang || '').toLowerCase().indexOf(prefix) === 0; });
      if (!list.length) list = voices;
      var re = tone === 'female'
        ? /female|woman|xiaoxiao|huihui|tingting|mei|zira|samantha/i
        : /male|man|yunxi|yunjian|david|daniel|alex/i;
      return list.filter(function (v) { return re.test(v.name || ''); })[0] || list[0] || null;
    } catch (e) { return null; }
  }
  function speakText(text, onDone, name) {
    try {
      if ('speechSynthesis' in window && window.SpeechSynthesisUtterance) {
        window.speechSynthesis.cancel();
        var lang = soundLangValue(name) || 'zh-CN';
        var u = new window.SpeechSynthesisUtterance(text);
        u.lang = lang;
        u.volume = 1;
        u.rate = 1;
        u.pitch = 1;
        var voice = voiceForTone(lang, name);
        if (voice) u.voice = voice;
        if (onDone) u.onend = onDone;
        window.speechSynthesis.speak(u);
        return true;
      }
    } catch (e) {}
    return false;
  }
  function speakReply(reply, name) {
    setSoundStatus('正在回应：' + reply);
    function done() {
      setSoundStatus('已发出声音回应：' + reply);
      var exitText = tr(String(soundScopedValue('soundExit', DEFAULT_PREF.soundExit, name) || '').trim());
      if (exitText) setTimeout(function () { speakSystem(exitText, null, name); }, 250);
    }
    if (speakText(reply, done, name)) return;
    playBeepFallback(name, reply);
  }
  function speakSystem(text, onDone, name) {
    var t = String(text || '').trim();
    if (!t) { if (onDone) onDone(); return false; }
    return speakText(t, onDone, name);
  }
  function callItemByName(name) {
    name = String(name || '').trim();
    if (!name) { toast('请输入要呼唤的物品名称'); return; }
    var input = $('#sound-item-name');
    if (input) input.value = name;
    setSoundStatus('正在唤醒…');
    showCallPopup(name, '正在唤醒…');
    var welcome = tr(String(soundScopedValue('soundWelcome', DEFAULT_PREF.soundWelcome, name) || '').trim());
    if (welcome) {
      if (speakSystem(welcome, function () { speakReply(soundReplyText(name), name); }, name)) return;
    }
    speakReply(soundReplyText(name), name);
  }
  function callItem() {
    var input = $('#sound-item-name');
    callItemByName(input ? input.value : '');
  }
  function callMyPhone() {
    var reply = tr('手机在这里，请来找我');
    setSoundStatus(reply);
    showCallPopup(tr('呼叫手机'), reply);
    vibrate([30, 50, 30, 50, 60]);
    if (!speakText(reply)) playBeepFallback('phone', reply);
  }
  function detectSoundItem(text) {
    var t = String(text || '').trim();
    var names = ((state.pref && state.pref.soundItemNames) || []).slice()
      .sort(function (a, b) { return String(b).length - String(a).length; });
    for (var i = 0; i < names.length; i++) {
      var n = String(names[i] || '').trim();
      if (n && t.indexOf(n) >= 0) return n;
    }
    return '';
  }
  function stripWakeWord(text, name) {
    var words = soundScopedList('soundWakeWords', DEFAULT_PREF.soundWakeWords, name).slice();
    var custom = String(soundScopedValue('soundWakeWord', DEFAULT_PREF.soundWakeWord, name) || '').trim();
    if (custom && words.indexOf(custom) < 0) words.unshift(custom);
    var t = String(text || '').trim();
    var lower = t.toLowerCase();
    for (var i = 0; i < words.length; i++) {
      var w = String(words[i] || '').trim();
      if (w && lower.indexOf(w.toLowerCase()) === 0) return t.slice(w.length).replace(/^[，,。！!\s]+/, '').trim();
    }
    return t;
  }
  function isPhoneWake(text) {
    var t = String(text || '').toLowerCase().replace(/[\s，,。！!？?]/g, '');
    return /寻迹寻迹|xunjixunji|heyxunji|helloxunji|喂寻迹|小寻小寻/.test(t);
  }
  function isFindPhoneCommand(text) {
    var t = String(text || '').toLowerCase();
    var isPhone = /手机|电话|iphone|安卓机|phone|mobile|cell\s*phone|smartphone|tel[eé]fono|t[eé]l[eé]phone|handy|携帯|スマホ|폰|telefono/.test(t);
    var isAction = /找|寻找|在哪|哪里|哪儿|where|find|locate|ring|响铃|响|d[oó]nde|où|ou est|wo ist|どこ|어디|donde/.test(t);
    return isPhone && isAction;
  }
  function handleAssistantQuery(text) {
    if (!isFindPhoneCommand(text)) return false;
    callMyPhone();
    return true;
  }
  function stopVoiceCall() {
    state.voiceListening = false;
    state.voiceAwakeUntil = 0;
    if (state.voiceRecognition) {
      try { state.voiceRecognition.abort(); } catch (e) {}
      state.voiceRecognition = null;
    }
    hideCallPopup();
    setSoundStatus(tr('已结束聆听'));
  }
  function wakePhoneAssistant(rest) {
    state.voiceAwakeUntil = Date.now() + 10000;
    setSoundStatus(tr('我在'));
    showCallPopup(tr('寻迹寻迹'), tr('我在'), true);
    var spoke = speakText(tr('我在'));
    var delay = spoke ? 700 : 150;
    if (rest && isFindPhoneCommand(rest)) {
      setTimeout(callMyPhone, delay);
    } else if (rest) {
      var item = detectSoundItem(rest);
      if (item) setTimeout(function () { callItemByName(item); }, delay);
    }
  }
  function beginVoiceListening() {
    if (!state.voiceListening || state.view !== 'sound') return;
    var SR = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SR) { setSoundStatus('当前浏览器不支持语音识别，请用 Chrome 或 Safari 打开'); state.voiceListening = false; return; }
    var recognition = new SR();
    recognition.lang = soundLangValue() || navigator.language || 'zh-CN';
    recognition.continuous = false;
    recognition.interimResults = false;
    recognition.maxAlternatives = 1;
    recognition.onresult = function (e) {
      var raw = e.results && e.results[0] && e.results[0][0] ? String(e.results[0][0].transcript || '') : '';
      if (isPhoneWake(raw)) {
        var rest = raw.replace(/寻迹寻迹|xunji\s*xunji/gi, '').trim();
        wakePhoneAssistant(rest);
        return;
      }
      if (handleAssistantQuery(raw)) return;
      var clean = raw.replace(/[。！？!?]/g, '').trim();
      var item = detectSoundItem(clean);
      if (item) { callItemByName(item); return; }
      var text = stripWakeWord(clean);
      if (text) callItemByName(text);
      else setSoundStatus('没有听清，请再说一次');
    };
    recognition.onerror = function (e) {
      var code = String((e && e.error) || '');
      if (code === 'not-allowed' || code === 'service-not-allowed') { stopVoiceCall(); return; }
      setSoundStatus('语音识别失败：' + speechErrorText(code));
    };
    recognition.onend = function () {
      state.voiceRecognition = null;
      if (state.voiceListening && state.view === 'sound') setTimeout(beginVoiceListening, 600);
    };
    try {
      state.voiceRecognition = recognition;
      recognition.start();
    } catch (e) {
      setSoundStatus('无法启动语音识别');
      state.voiceListening = false;
    }
  }
  function startVoiceCall() {
    if (state.voiceListening) { stopVoiceCall(); return; }
    if (navigator.mediaDevices && navigator.mediaDevices.getUserMedia) {
      navigator.mediaDevices.getUserMedia({ audio: true }).then(function (stream) {
        stream.getTracks().forEach(function (t) { try { t.stop(); } catch (e) {} });
      }).catch(function () {});
    }
    state.voiceListening = true;
    state.voiceAwakeUntil = 0;
    setSoundStatus('正在聆听，请说出唤醒词和物品名称…');
    showCallPopup(tr('语音呼唤'), '正在聆听，请说出唤醒词和物品名称…', true);
    beginVoiceListening();
  }
  function saveSoundOption(field, value) {
    var sp = soundScopePref(state.soundScopeItem, true);
    if (sp) sp[field] = value;
    else state.pref[field] = value;
    savePref();
  }
  function syncSoundSetting() {
    var input = $('#sound-setting-value');
    if (!input) return;
    var v = String(input.value || '').trim();
    var newInput = $('#sound-new-preset-input');
    var nv = newInput ? String(newInput.value || '').trim() : '';
    if (nv) {
      var listKey = soundListField(state.soundSettingKey);
      if (listKey) {
        var list = soundSettingList(state.soundSettingKey).slice();
        if (list.indexOf(nv) < 0) list.push(nv);
        var scope = soundScopePref(state.soundScopeItem, true);
        if (scope) scope[listKey] = list;
        else state.pref[listKey] = list;
        v = nv;
        input.value = nv;
        state.soundAddingPreset = false;
      }
    }
    if (!v) return;
    var field = soundField(state.soundSettingKey);
    if (field) saveSoundOption(field, v);
  }
  var WAKE_WORD_CN = {
    'Xunji Xunji': '寻迹寻迹', 'Xunji': '寻迹', 'Hey Xunji': '喂寻迹', 'Hello Xunji': '你好寻迹',
    'Little Xun': '小寻', 'Xiao Xun': '小寻',
    'Lazy Sheep': '懒羊羊', 'Huahua': '花花', 'Lele': '乐乐'
  };
  function displayWakeWord(value) {
    var v = String(value == null ? '' : value);
    if (currentLang() !== 'en' && WAKE_WORD_CN[v]) return tr(WAKE_WORD_CN[v]);
    return tr(v);
  }
  function displaySoundValue(key, value) {
    var k = key == null ? state.soundSettingKey : key;
    return k === 'wake' ? displayWakeWord(value) : tr(value);
  }
  function soundRawValue(key, name) {
    var field = soundField(key == null ? state.soundSettingKey : key);
    return field ? String(soundScopedValue(field, DEFAULT_PREF[field], name) || '') : '';
  }
  function soundSettingValue(key, name) {
    var field = soundField(key == null ? state.soundSettingKey : key);
    if (!field) return '';
    return displaySoundValue(key, String(soundScopedValue(field, DEFAULT_PREF[field], name) || ''));
  }
  function soundSettingList(key, name) {
    var field = soundListField(key == null ? state.soundSettingKey : key);
    if (!field) return [];
    return soundScopedList(field, DEFAULT_PREF[field], name);
  }
  function soundSettingsSheetHTML() {
    var key = state.soundSettingKey;
    var tabs = [
      { key: 'wake', label: '唤醒词' }, { key: 'reply', label: '回复内容' }, { key: 'voice', label: '音色' },
      { key: 'welcome', label: '欢迎语音' }, { key: 'exit', label: '退出语音' }, { key: 'lang', label: '识别语言' }
    ];
    var grid = '<div class="sound-settings-grid">' + tabs.map(function (t) {
      return '<button class="' + (key === t.key ? 'active' : '') + '" data-action="sound-setting-tab" data-key="' + t.key + '">' + tr(t.label) + '</button>';
    }).join('') + '</div>';
    var editor = '';
    if (key === 'voice') {
      editor = '<div class="sound-option-row">' +
        ['default', 'female', 'male'].map(function (v, i) {
          var labels = ['默认', '女声', '男声'];
          return '<button class="' + ((soundSettingValue('voice') || 'default') === v ? 'active' : '') + '" data-action="sound-voice" data-value="' + v + '">' + tr(labels[i]) + '</button>';
        }).join('') + '</div>';
    } else if (key === 'lang') {
      editor = '<div class="sound-option-row">' +
        [['auto', '中英自动'], ['zh-CN', '中文'], ['en-US', '英文']].map(function (o) {
          return '<button class="' + ((soundSettingValue('lang') || 'auto') === o[0] ? 'active' : '') + '" data-action="sound-lang" data-value="' + o[0] + '">' + tr(o[1]) + '</button>';
        }).join('') + '</div>';
    } else {
      var presets = soundSettingList(key);
      var chips = presets.length ? '<div class="sound-preset-title">' + tr((key === 'wake' ? '常用唤醒词' : '常用回复')) + '</div><div class="sound-chips">' + presets.map(function (v) {
        var active = v === soundRawValue(key) ? ' active' : '';
        return '<button class="sound-chip' + active + '" data-action="sound-preset" data-value="' + escapeHTML(v) + '">' + escapeHTML(displaySoundValue(key, v)) + '</button>';
      }).join('') + '</div>' : '';
      editor = '<input class="form-input" id="sound-setting-value" value="' + escapeHTML(soundSettingValue()) + '">' + chips;
    }
    return '<div class="sheet-mask show" data-action="close-sheet"></div>' +
      '<div class="sheet show"><div class="sheet-handle"></div>' +
      '<div class="sheet-head"><h2>' + tr('声音自定义') + '</h2>' +
      '<button class="sheet-close" data-action="close-sheet">✕</button></div>' +
      '<div class="sound-settings">' + grid + editor +
      '<div class="sound-btn-row"><button class="link-btn" data-action="save-sound-setting">' + tr('保存') + '</button>' +
      '<button class="link-btn ghost" data-action="preview-sound-setting">' + tr('试听') + '</button></div></div></div>';
  }

  /* ---------------- 蓝牙语音播报 ---------------- */
  var BT_SERVICE_UUID = '0000ffe0-0000-1000-8000-00805f9b34fb';
  var BT_CHAR_UUID = '0000ffe1-0000-1000-8000-00805f9b34fb';
  var BT_COMMANDS = [
    { code: '41', name: '花花唤醒', icon: '🌸' },
    { code: '42', name: '找钥匙', icon: '🔑' },
    { code: '43', name: '懒羊羊唤醒', icon: '🐑' },
    { code: '44', name: '记录位置', icon: '📍' },
    { code: '45', name: '播报清单', icon: '📋' },
    { code: '46', name: '花花再见', icon: '👋' },
    { code: '47', name: '你好乐乐', icon: '🎈' },
    { code: '48', name: '乐乐再见', icon: '🌙' },
    { code: '49', name: '懒羊羊再见', icon: '💤' }
  ];
  function btSupported() {
    return !!(navigator.bluetooth && navigator.bluetooth.requestDevice);
  }
  function btCardHTML() {
    var b = state.bt;
    var status = b.status || (b.connected ? '已连接：' + ((b.device && b.device.name) || '蓝牙设备') : '未连接');
    var head = '<div class="link-card sound-card bt-card">' +
      '<div class="sound-card-title">📡 ' + tr('蓝牙语音播报') + '</div>' +
      '<div class="bt-status' + (b.connected ? ' on' : '') + '">' + escapeHTML(status) + '</div>';
    if (!btSupported()) {
      return head + '<div class="bt-no-support">' + tr('当前浏览器不支持 Web Bluetooth，请使用安卓 Chrome / Edge 或电脑版 Chrome 打开本页。iPhone Safari 与微信内置浏览器暂不支持。') + '</div></div>';
    }
    var btn = b.connected
      ? '<button class="link-btn ghost" data-action="bt-disconnect">' + tr('断开蓝牙') + '</button>'
      : '<button class="link-btn" data-action="bt-connect"' + (b.connecting ? ' disabled' : '') + '>' + tr(b.connecting ? '正在连接…' : '连接蓝牙模块') + '</button>';
    var grid = '<div class="bt-grid">' + BT_COMMANDS.map(function (c) {
      return '<button class="bt-play-btn" data-action="bt-play" data-code="' + c.code + '"' + (b.connected ? '' : ' disabled') + '>' +
        '<span class="bt-play-icon">' + c.icon + '</span><span class="bt-play-name">' + tr(c.name) + '</span>' +
        '<span class="bt-play-code">0x' + c.code + '</span></button>';
    }).join('') + '</div>';
    return head + '<div class="bt-btn-row">' + btn + '</div>' + grid +
      '<div class="bt-tip">' + tr('首次连接时，在弹窗列表中选择 JDY-08（名称可能显示为 JDY-08 或一串地址）；若列表为空，请先断开其他蓝牙调试 App 与模块的连接，并给模块重新上电。连接后点按按钮即可播报。') + '</div></div>';
  }
  function btSetStatus(text) {
    state.bt.status = String(text || '');
    if (state.view === 'sound') render();
  }
  function onBtDisconnected() {
    var b = state.bt;
    b.connected = false;
    b.device = null;
    b.server = null;
    b.characteristic = null;
    b.connecting = false;
    btSetStatus('蓝牙已断开');
  }
  async function btConnect() {
    if (!btSupported()) { toast('当前浏览器不支持蓝牙，请使用安卓 Chrome'); return; }
    var b = state.bt;
    if (b.connecting || b.connected) return;
    b.connecting = true;
    btSetStatus('正在搜索蓝牙设备…');
    try {
      var device = await navigator.bluetooth.requestDevice({
        acceptAllDevices: true,
        optionalServices: [BT_SERVICE_UUID]
      });
      b.device = device;
      btSetStatus('正在连接 ' + (device.name || '设备') + '…');
      device.addEventListener('gattserverdisconnected', onBtDisconnected);
      var server = await device.gatt.connect();
      b.server = server;
      btSetStatus('正在发现服务…');
      var service = await server.getPrimaryService(BT_SERVICE_UUID);
      var characteristic = await service.getCharacteristic(BT_CHAR_UUID);
      b.characteristic = characteristic;
      if (characteristic.startNotifications) {
        try { await characteristic.startNotifications(); } catch (e) {}
      }
      b.connected = true;
      b.connecting = false;
      btSetStatus('已连接：' + (device.name || 'JDY-08'));
      toast('蓝牙连接成功');
    } catch (err) {
      b.connecting = false;
      b.connected = false;
      var msg = (err && err.message) ? err.message : String(err || '未知错误');
      if (/user chose to cancel|No device selected|cancel/i.test(msg)) msg = '已取消选择设备';
      btSetStatus('连接失败：' + msg);
      toast('蓝牙连接失败：' + msg);
    }
  }
  function btDisconnect() {
    var b = state.bt;
    try { if (b.device && b.device.gatt && b.device.gatt.connected) b.device.gatt.disconnect(); } catch (e) {}
    onBtDisconnected();
    toast('已断开蓝牙');
  }
  async function btPlay(code) {
    var b = state.bt;
    if (!b.connected || !b.characteristic) { toast('请先连接蓝牙模块'); return; }
    if (!/^[0-9A-Fa-f]{2}$/.test(String(code || ''))) { toast('指令格式错误'); return; }
    try {
      var bytes = new Uint8Array([parseInt(code, 16)]);
      if (b.characteristic.writeValueWithoutResponse) await b.characteristic.writeValueWithoutResponse(bytes);
      else await b.characteristic.writeValue(bytes);
      var name = (BT_COMMANDS.filter(function (c) { return c.code === String(code).toUpperCase(); })[0] || {}).name || '指令';
      btSetStatus('已发送：' + name + ' (0x' + String(code).toUpperCase() + ')');
      toast('已发送播报指令');
    } catch (err) {
      var msg = (err && err.message) ? err.message : String(err || '未知错误');
      btSetStatus('发送失败：' + msg);
      toast('发送失败：' + msg);
    }
  }

  function soundSettingsPageHTML() {
    var scopeName = String(state.soundScopeItem || '').trim();
    var scope = scopeName
      ? '<div class="sound-scope">' + tr('正在自定义：') + escapeHTML(scopeName) + '</div>'
      : '<div class="sound-scope muted">' + tr('通用设置：新物品默认使用') + '</div>';
    var key = state.soundSettingKey;
    var tabs = [
      { key: 'wake', label: '唤醒词' }, { key: 'reply', label: '回复内容' }, { key: 'voice', label: '音色' },
      { key: 'welcome', label: '欢迎语音' }, { key: 'exit', label: '退出语音' }, { key: 'lang', label: '识别语言' }
    ];
    var grid = '<div class="sound-settings-grid">' + tabs.map(function (t) {
      return '<button class="' + (key === t.key ? 'active' : '') + '" data-action="sound-setting-tab" data-key="' + t.key + '">' + tr(t.label) + '</button>';
    }).join('') + '</div>';
    var editor = '';
    if (key === 'voice') {
      editor = '<div class="sound-option-row">' +
        ['default', 'female', 'male'].map(function (v, i) {
          var labels = ['默认', '女声', '男声'];
          return '<button class="' + ((soundSettingValue('voice') || 'default') === v ? 'active' : '') + '" data-action="sound-voice" data-value="' + v + '">' + tr(labels[i]) + '</button>';
        }).join('') + '</div>';
    } else if (key === 'lang') {
      editor = '<div class="sound-option-row">' +
        [['auto', '中英自动'], ['zh-CN', '中文'], ['en-US', '英文']].map(function (o) {
          return '<button class="' + ((soundSettingValue('lang') || 'auto') === o[0] ? 'active' : '') + '" data-action="sound-lang" data-value="' + o[0] + '">' + tr(o[1]) + '</button>';
        }).join('') + '</div>';
    } else {
      var presets = soundSettingList(key);
      var canAddPreset = !!soundListField(key);
      var chipList = presets.map(function (v) {
        var active = v === soundRawValue(key) ? ' active' : '';
        return '<button class="sound-chip' + active + '" data-action="sound-preset" data-value="' + escapeHTML(v) + '">' + escapeHTML(displaySoundValue(key, v)) + '</button>';
      }).join('');
      var chips = canAddPreset
        ? '<div class="sound-preset-title">' + tr(key === 'wake' ? '常用唤醒词' : '常用回复') + '</div>' +
          '<div class="sound-chips">' + chipList + '<button class="sound-chip add" data-action="sound-add-preset">＋ ' + tr('新建') + '</button></div>'
        : '';
      var newPreset = canAddPreset && state.soundAddingPreset
        ? '<div class="sound-new-preset"><input class="form-input" id="sound-new-preset-input" placeholder="' + tr('请输入新内容') + '">' +
          '<button class="btn btn-primary" data-action="sound-delete-preset">' + tr('删除') + '</button>' +
          '<button class="btn" data-action="sound-add-preset-cancel">' + tr('取消') + '</button></div>'
        : '';
      editor = '<label class="form-label">' + tr(key === 'wake' ? '唤醒词' : (key === 'reply' ? '回复内容' : (key === 'welcome' ? '欢迎语音' : '退出语音'))) + '</label>' +
        '<textarea class="form-input sound-textarea" id="sound-setting-value" rows="3">' + escapeHTML(soundSettingValue()) + '</textarea>' + chips + newPreset;
    }
    return '<div class="page sound-settings-page"><div class="sound-settings">' + scope + grid + editor +
      '<div class="sound-btn-row"><button class="link-btn ghost" data-action="preview-sound-setting">' + tr('试听') + '</button>' +
      '<button class="link-btn" data-action="save-sound-setting">' + tr('保存') + '</button></div></div></div>';
  }

  /* ---------------- 分类管理 ---------------- */
  function categoryManageHTML() {
    var items = getItems().filter(function (it) { return !it.trashed; });
    function letterOf(f) { return categoryLetter(f); }
    var sorted = state.folders.slice().sort(function (a, b) { return letterOf(a).localeCompare(letterOf(b)); });
    var rows = sorted.map(function (f, i) {
      var cnt = items.filter(function (it) { return it.folder === f; }).length;
      return '<div class="category-row" data-action="open-category-detail" data-cat="' + escapeHTML(f) + '">' +
        '<span class="cat-letter">' + letterOf(f) + '</span>' +
        '<span class="cat-dot" style="background:' + CATEGORY_COLORS[i % CATEGORY_COLORS.length] + '"></span>' +
        '<span class="cat-name">' + escapeHTML(f) + '</span>' +
        '<span class="cat-count">' + cnt + ' 件</span><span class="me-arrow">›</span></div>';
    }).join('');
    var letters = sorted.map(letterOf).filter(function (v, i, a) { return a.indexOf(v) === i; }).sort();
    return '<div class="page category-page">' +
      '<div class="section-title">物品分类<span class="muted small">按字母排序</span></div>' +
      '<div class="category-add"><input id="new-folder-input" placeholder="输入自定义分类名"><button data-action="add-folder">添加</button></div>' +
      '<div class="category-list">' + rows + '</div>' +
      '<div class="alpha-index">' + letters.map(function (l) { return '<span>' + l + '</span>'; }).join('') + '</div>' +
    '</div>';
  }

  /* ---------------- 分类分组独立页 ---------------- */
  function categoryGroupHTML() {
    var cat = state.groupCategory || '';
    var list = sortItems(getItems().filter(function (it) { return !it.trashed && it.folder === cat; }));
    var body = list.length
      ? '<div class="item-list">' + list.map(itemCardHTML).join('') + '</div>'
      : '<div class="empty"><div class="empty-emoji">🗂️</div><div class="empty-text">' + tr('该分类还没有物品') + '</div></div>';
    return '<div class="page group-page"><div class="section-title">' + escapeHTML(cat) +
      '<span class="muted small">' + list.length + ' ' + tr('件物品') + '</span></div>' + body + '</div>';
  }

  /* ---------------- 物品详情 ---------------- */
  function itemDetailHTML() {
    var it = findItem(state.currentId);
    if (!it) return '<div class="empty"><div class="empty-emoji">🗂️</div><div class="empty-text">' + tr('物品不存在或已删除') + '</div></div>';
    var d = daysUntil(it.expiry);
    var status = d == null ? tr('未设置日期') : (d < 0 ? tr('已过期 ') + Math.abs(d) + tr(' 天') : (d === 0 ? tr('今天到期') : tr('剩 ') + d + tr(' 天')));
    var dayClass = d != null && d <= 7 ? (d < 0 ? 'expired' : 'soon') : '';
    var thumb = it.image
      ? '<div class="item-thumb" style="width:76px;height:76px" data-action="view-photo" data-src="' + escapeHTML(it.image) + '"><img src="' + escapeHTML(it.image) + '" alt=""></div>'
      : '<div class="item-thumb art-thumb" style="width:76px;height:76px">' + itemArtHTML(it) + '</div>';
    var actions = it.trashed
      ? '<button class="btn" data-action="delete-item" data-id="' + it.id + '">' + tr('彻底删除') + '</button>' +
        '<button class="btn btn-primary" data-action="restore-item" data-id="' + it.id + '">' + tr('恢复') + '</button>'
      : '<button class="btn" data-action="toggle-item-opened" data-id="' + it.id + '">' + tr(it.opened ? '取消开封' : '标记开封') + '</button>' +
        '<button class="btn" data-action="trash-item" data-id="' + it.id + '">' + tr('移入回收站') + '</button>';
    var info = '';
    if (!state.detailCollapsed) {
      info = '<div class="link-card detail-info">' +
        '<div class="link-row"><span>' + tr('保质期至') + '</span><span class="bold">' + escapeHTML(formatDate(it.expiry)) + '</span></div>' +
        '<div class="link-row"><span>' + tr('生产日期') + '</span><span>' + escapeHTML(formatDate(it.production)) + '</span></div>' +
        '<div class="link-row"><span>' + tr('过期提醒') + '</span><span>' + (it.reminder != null ? it.reminder + ' ' + tr('天前') : '—') + '</span></div>' +
        '<div class="link-row"><span>' + tr('数量') + '</span><span>' + (it.quantity || 1) + ' ' + escapeHTML(tr(it.unit || '件')) + '</span></div>' +
        '<div class="link-row"><span>' + tr('分类') + '</span><span>' + escapeHTML(tr(it.folder || '—')) + '</span></div>' +
        '<div class="link-row"><span>' + tr('位置') + '</span><span>' + escapeHTML(it.location || '—') + '</span></div>' +
        '<div class="link-row"><span>' + tr('状态') + '</span><span>' + tr(it.opened ? '已开封' : '未开封') + '</span></div>' +
        '<div class="link-row"><span>' + tr('备注') + '</span><span style="max-width:62%;text-align:right">' + escapeHTML(it.note || '—') + '</span></div>' +
      '</div>';
    }
    return '<div class="page detail-page">' +
      '<div class="link-card center detail-hero">' + thumb +
        '<div class="item-name" style="justify-content:center;margin-top:10px">' + escapeHTML(it.name) + '</div>' +
        '<div class="item-days ' + dayClass + '" style="margin-top:4px">' + escapeHTML(status) + '</div>' +
      '</div>' + info +
      '<div class="detail-actions"><div class="detail-btns">' + actions + '</div></div>' +
    '</div>';
  }

  /* ---------------- 通用弹层 ---------------- */
  function sheetShell(title, body) {
    return '<div class="sheet-mask show" data-action="close-overlay"></div>' +
      '<div class="sheet show"><div class="sheet-handle"></div>' +
        '<div class="sheet-head"><h2>' + escapeHTML(title) + '</h2>' +
        '<button class="sheet-close" data-action="close-overlay">✕</button></div>' + body + '</div>';
  }
  function syncBindDraft() {
    var d = state.bindDraft || (state.bindDraft = {});
    var sel = $('#bind-item-select'), name = $('#bind-item-name');
    var no = $('#bind-device-no'), pw = $('#bind-device-pwd');
    if (sel) d.selectedId = sel.value;
    if (name) d.name = name.value;
    if (no) d.deviceNo = no.value;
    if (pw) d.devicePwd = pw.value;
    return d;
  }
  function openBindSheet(mode) {
    var b = state.deviceBind || {};
    var edit = mode === 'edit';
    var d = {
      mode: edit ? 'edit' : 'new',
      selectedId: edit ? (b.itemId || '') : '',
      name: edit ? (b.itemName || '') : '',
      photo: edit ? (b.photo || '') : '',
      deviceNo: edit ? (b.deviceNo || '') : '',
      devicePwd: edit ? (b.devicePwd || '') : '',
      api: state.deviceApi || DEFAULT_DEVICE_API,
      aiFileName: ''
    };
    state.bindDraft = d;
    state.bindMode = d.mode;
    state.overlay = { type: 'deviceBind' };
    renderOverlay();
  }
  function deviceBindHTML() {
    var d = state.bindDraft || {};
    var edit = (d.mode || state.bindMode) === 'edit';
    var items = getItems().filter(function (it) { return !it.trashed; });
    var selectHTML = '';
    if (edit) {
      var opts = items.map(function (it) {
        return '<option value="' + escapeHTML(it.id) + '"' + (d.selectedId === it.id ? ' selected' : '') + '>' + escapeHTML(it.name || tr('未命名')) + '</option>';
      }).join('');
      selectHTML = '<div class="bind-step">1. ' + tr('选择要修改的物品') + '</div>' +
        '<select id="bind-item-select" class="bind-input">' + opts + '</select>';
    } else {
      selectHTML = '<div class="bind-step">1. ' + tr('物品信息') + '</div>';
    }
    var photoPreview = d.photo
      ? '<div class="bind-photo-preview zoomable" data-action="view-photo" data-src="' + escapeHTML(d.photo) + '"><img src="' + escapeHTML(d.photo) + '" alt=""></div>'
      : '<div class="bind-photo-preview">📷</div>';
    return sheetShell(edit ? tr('修改绑定') : tr('新建绑定'),
      '<div class="bind-sheet">' +
        selectHTML +
        '<input id="bind-item-name" class="bind-input" placeholder="' + tr(edit ? '物品名称' : '请输入物品名称') + '" value="' + escapeHTML(d.name || '') + '">' +
        '<div class="bind-photo-row">' + photoPreview +
          '<button type="button" class="btn" data-action="bind-pick-photo">' + tr('拍照 / 从相册选择（可裁剪）') + '</button></div>' +
        '<div class="bind-photo-tip">' + tr('选好照片后可选择“直接使用”或“自定义裁剪”，裁剪后会显示在物品定位旁边。') + '</div>' +
        '<button type="button" class="btn bind-ai-btn" data-action="ai-recognize-item">' + tr('AI 识别物品名称') + '</button>' +
        '<input type="file" id="bind-photo-file" accept="image/*" style="display:none">' +
        '<div class="bind-step">2. ' + tr('设备编号和密码') + '</div>' +
        '<input id="bind-device-no" class="bind-input" placeholder="' + tr('设备编号') + '" value="' + escapeHTML(d.deviceNo || '') + '">' +
        '<input id="bind-device-pwd" class="bind-input" type="password" placeholder="' + tr('设备密码') + '" value="' + escapeHTML(d.devicePwd || '') + '">' +
        '<div class="bind-tip">' + tr('云端服务地址已内置，只需填写设备号和密码。验证正确后会显示定位地图，并自动生成分享码。') + '</div>' +
        '<div class="bind-foot"><button class="btn" data-action="close-overlay">' + tr('取消') + '</button>' +
          '<button class="btn btn-primary" data-action="save-device-bind">' + tr(edit ? '更新绑定' : '完成绑定') + '</button></div>' +
      '</div>');
  }
  var AI_CLASS_CN = {
    bottle: '水瓶', 'wine glass': '酒杯', cup: '水杯', fork: '叉子', knife: '刀具', spoon: '勺子', bowl: '碗',
    banana: '香蕉', apple: '苹果', sandwich: '三明治', orange: '橙子', broccoli: '西兰花', carrot: '胡萝卜',
    'hot dog': '热狗', pizza: '披萨', donut: '甜甜圈', cake: '蛋糕',
    chair: '椅子', couch: '沙发', 'potted plant': '盆栽', bed: '床', 'dining table': '餐桌', toilet: '马桶',
    tv: '电视', laptop: '笔记本电脑', mouse: '鼠标', remote: '遥控器', keyboard: '键盘', 'cell phone': '手机',
    microwave: '微波炉', oven: '烤箱', toaster: '烤面包机', sink: '水槽', refrigerator: '冰箱',
    book: '书籍', clock: '时钟', vase: '花瓶', scissors: '剪刀', 'teddy bear': '毛绒玩具',
    'hair drier': '吹风机', toothbrush: '牙刷', backpack: '背包', umbrella: '雨伞', handbag: '手提包',
    tie: '领带', suitcase: '行李箱', key: '钥匙', headphones: '耳机', 'head phone': '耳机',
    cat: '猫', dog: '狗', bird: '鸟', fish: '鱼', person: '人', bicycle: '自行车', car: '汽车',
    bus: '公交车', train: '火车', truck: '卡车', boat: '船', airplane: '飞机'
  };
  var aiModelPromise = null;
  function localAiRecognize(seed) {
    var dict = [
      ['水杯|杯子|cup|bottle', '水杯'], ['牛奶|酸奶|milk|yogurt', '牛奶'],
      ['面包|蛋糕|bread|cake', '面包'], ['药|维生素|pill|medicine', '药品'],
      ['钥匙|key', '钥匙'], ['耳机|headphone', '耳机'], ['防晒|霜|cream', '防晒霜'],
      ['水果|苹果|apple', '苹果'], ['书|book', '书籍']
    ];
    for (var i = 0; i < dict.length; i++) {
      if (new RegExp(dict[i][0]).test(seed)) return dict[i][1];
    }
    return '';
  }
  function applyAiGuess(guess, confidence) {
    var d = state.bindDraft || syncBindDraft();
    var nameInput = $('#bind-item-name');
    if (nameInput) nameInput.value = guess;
    d.name = guess;
    toast(tr('AI 识别为：') + guess + (confidence ? tr('，置信度 ') + confidence + '%' : ''));
  }
  function aiRecognizeItem() {
    var d = syncBindDraft();
    if (!d.photo) { toast('请先拍照或选择物品照片'); return; }
    var seed = String(d.aiFileName || '').toLowerCase();
    var fallback = function (modelFailed) {
      var guess = localAiRecognize(seed);
      if (!guess) { toast('本地识别未匹配，请手动填写名称'); return; }
      applyAiGuess(guess);
      if (modelFailed) toast('模型加载失败，已使用本地识别');
    };
    if (!window.cocoSsd || !window.cocoSsd.load) { fallback(); return; }
    toast('正在识别…');
    if (!aiModelPromise) {
      aiModelPromise = window.cocoSsd.load({ base: 'lite_mobilenet_v2' }).catch(function (e) {
        aiModelPromise = null;
        throw e;
      });
    }
    aiModelPromise.then(function (model) {
      var img = new Image();
      img.onload = function () {
        model.detect(img, 10).then(function (preds) {
          var pick = preds && preds[0];
          var label = pick ? (AI_CLASS_CN[pick.class] || pick.class) : '';
          if (!label) { fallback(); return; }
          applyAiGuess(label, pick.score ? Math.round(pick.score * 100) : '');
        }).catch(function () { fallback(); });
      };
      img.onerror = function () { fallback(); };
      img.src = d.photo;
    }).catch(function () { fallback(true); });
  }
  function saveDeviceBind() {
    var d = syncBindDraft();
    var name = String(d.name || '').trim();
    var photo = d.photo || '';
    if (d.selectedId) {
      var it = findItem(d.selectedId);
      if (it) { name = it.name || name; photo = it.image || photo; }
    }
    if (!name) { toast('请选择物品或填写物品名称'); return; }
    if (!String(d.deviceNo || '').trim()) { toast('请输入设备编号'); return; }
    if (!String(d.devicePwd || '')) { toast('请输入设备密码'); return; }
    if (!validLocalDevice(d.deviceNo, d.devicePwd)) { toast('设备号或密码不正确'); return; }
    var shareUrl = normalizeLocatorLink(DEFAULT_LOCATOR_LINK);
    if (!shareUrl) shareUrl = DEFAULT_LOCATOR_LINK;

    var api = normalizeDeviceApi(d.api || state.deviceApi || DEFAULT_DEVICE_API);
    var previous = state.deviceBind || {};
    var isEdit = (d.mode || state.bindMode) === 'edit';
    var local = {
      itemId: d.selectedId || '',
      itemName: name,
      photo: photo,
      deviceNo: String(d.deviceNo).trim(),
      devicePwd: String(d.devicePwd || ''),
      shareUrl: shareUrl,
      verified: true,
      boundAt: isEdit && previous.boundAt ? previous.boundAt : Date.now()
    };
    state.deviceBind = local;
    state.deviceVerified = true;
    state.deviceApi = api;
    state.locatorShare = shareUrl;
    try { localStorage.setItem(LOCATOR_KEY, shareUrl); } catch (e) {}
    persistDeviceBind();
    saveDeviceApi();
    state.overlay = null;
    state.bindDraft = null;
    render();
    if (!api) { toast('设备已保存到本机'); return; }

    toast('正在同步云端…');
    fetch(api + '/api/bind', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        deviceNo: local.deviceNo,
        password: local.devicePwd,
        itemName: local.itemName,
        photo: local.photo,
        shareUrl: local.shareUrl
      })
    }).then(function (r) { return r.json(); }).then(function (res) {
      if (!res.ok) throw new Error(res.error || '云端绑定失败');
      state.deviceShareCode = String(res.shareCode || '').toUpperCase();
      saveDeviceApi();
      render();
      toast('云端绑定成功，分享码：' + state.deviceShareCode);
    }).catch(function (err) {
      toast('本机已保存，云端失败：' + (err && err.message || err));
    });
  }
  function openAccessSheet() {
    state.overlay = { type: 'deviceAccess' };
    renderOverlay();
  }
  function deviceAccessHTML() {
    return sheetShell(tr('连接别人的设备'),
      '<div class="bind-sheet">' +
        '<div class="bind-step">' + tr('推荐：输入机主给你的分享码') + '</div>' +
        '<input id="access-code" class="bind-input" placeholder="' + tr('分享码') + '" value="' + escapeHTML(state.deviceShareCode || '') + '">' +
        '<div class="bind-step">' + tr('或者输入设备号和密码') + '</div>' +
        '<input id="access-no" class="bind-input" placeholder="' + tr('设备编号') + '">' +
        '<input id="access-pwd" class="bind-input" type="password" placeholder="' + tr('设备密码') + '">' +
        '<div class="bind-tip">' + tr('连接成功后，刷新位置会直接读取这台设备的实时位置，并显示你到设备的距离。') + '</div>' +
        '<div class="bind-foot"><button class="btn" data-action="close-overlay">' + tr('取消') + '</button>' +
          '<button class="btn btn-primary" data-action="save-device-access">' + tr('连接设备') + '</button></div>' +
      '</div>');
  }
  function saveDeviceAccess() {
    var codeEl = $('#access-code'), noEl = $('#access-no'), pwEl = $('#access-pwd');
    var api = normalizeDeviceApi(state.deviceApi || DEFAULT_DEVICE_API);
    var code = String(codeEl ? codeEl.value : '').trim().toUpperCase();
    var no = String(noEl ? noEl.value : '').trim();
    var pwd = String(pwEl ? pwEl.value : '');
    if (!code && (!no || !pwd)) { toast('请输入分享码，或设备号和密码'); return; }
    state.deviceApi = api;
    saveDeviceApi();
    toast('正在连接设备…');
    fetch(api + '/api/access', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(code ? { shareCode: code } : { deviceNo: no, password: pwd })
    }).then(function (r) { return r.json(); }).then(function (res) {
      if (!res.ok) throw new Error(res.error || '连接失败');
      state.deviceShareCode = String(res.shareCode || '').toUpperCase();
      if (res.shareUrl) {
        var linkedShare = normalizeLocatorLink(res.shareUrl);
        if (linkedShare) {
          state.locatorShare = linkedShare;
          try { localStorage.setItem(LOCATOR_KEY, linkedShare); } catch (e) {}
        }
      }
      state.deviceBind = { itemName: res.itemName || '', photo: res.photo || '', deviceNo: res.deviceNo || '', shareUrl: state.locatorShare, verified: true };
      state.deviceVerified = true;
      persistDeviceBind();
      saveDeviceApi();
      state.overlay = null;
      render();
      toast('已连接：' + (res.itemName || '设备'));
      refreshLocator();
    }).catch(function (err) {
      toast('连接失败：' + (err && err.message || err));
    });
  }
  function calendarPickerHTML(o) {
    var value = o.value || todayStr();
    var month = (o.month && !isNaN(o.month.getTime())) ? o.month : new Date(value + 'T00:00:00');
    var y = month.getFullYear();
    var mo = month.getMonth();
    var days = new Date(y, mo + 1, 0).getDate();
    var start = (new Date(y, mo, 1).getDay() + 6) % 7;
    var title = value ? (mo + 1) + '月' + Number(value.split('-')[2]) + '日 ' + weekdayCN(value) : '请选择日期';
    var cells = ['一', '二', '三', '四', '五', '六', '日'].map(function (w) {
      return '<div class="date-week">' + w + '</div>';
    }).join('');
    for (var i = 0; i < start; i++) cells += '<div class="date-cell"></div>';
    for (var d = 1; d <= days; d++) {
      var ds = y + '-' + pad(mo + 1) + '-' + pad(d);
      cells += '<div class="date-cell' + (ds === value ? ' selected' : '') + '" data-action="date-select-day" data-date="' + ds + '">' + d + '</div>';
    }
    return '<div class="date-picker">' +
      '<div class="date-picker-head"><div class="date-year">' + y + '年</div><div class="date-title">' + title + '</div></div>' +
      '<div class="date-month"><button data-action="date-prev">‹</button><span>' + y + '年' + (mo + 1) + '月</span><button data-action="date-next">›</button></div>' +
      '<div class="date-grid">' + cells + '</div>' +
      '<div class="date-picker-foot"><button data-action="clear-date">清除</button><button data-action="cancel-date">取消</button><button data-action="confirm-date">设置</button></div>' +
    '</div>';
  }
  function timePickerHTML(o) {
    var v = String(o.value || '09:00').split(':');
    var h = parseInt(v[0], 10) || 0;
    var m = parseInt(v[1], 10) || 0;
    var ampm = h < 12 ? 'am' : 'pm';
    function two(n) { return pad(n); }
    return '<div class="time-picker">' +
      '<div class="time-picker-head"><span>' + tr(o.title || '通知时间') + '</span><b>' + two(h) + ':' + two(m) + '</b></div>' +
      '<div class="time-picker-body">' +
        '<div class="time-col"><button data-action="time-step" data-part="hour" data-delta="1">＋</button><b>' + two(h) + '</b><button data-action="time-step" data-part="hour" data-delta="-1">−</button><small>' + tr('时') + '</small></div>' +
        '<span class="time-colon">:</span>' +
        '<div class="time-col"><button data-action="time-step" data-part="minute" data-delta="1">＋</button><b>' + two(m) + '</b><button data-action="time-step" data-part="minute" data-delta="-1">−</button><small>' + tr('分') + '</small></div>' +
        '<div class="time-ampm"><button class="' + (ampm === 'am' ? 'active' : '') + '" data-action="time-ampm" data-ampm="am">' + tr('上午') + '</button>' +
          '<button class="' + (ampm === 'pm' ? 'active' : '') + '" data-action="time-ampm" data-ampm="pm">' + tr('下午') + '</button></div>' +
      '</div>' +
      '<div class="time-picker-foot"><button class="btn" data-action="close-overlay">' + tr('取消') + '</button>' +
        '<button class="btn btn-primary" data-action="save-notify-time">' + tr('保存') + '</button></div>' +
    '</div>';
  }
  function overlayHTML() {
    var o = state.overlay;
    if (!o) return '';
    if (o.type === 'coach') return coachHTML();
    if (o.type === 'date') {
      return '<div class="sheet-mask show" data-action="cancel-date"></div>' +
        '<div class="sheet show date-sheet">' + calendarPickerHTML(o) + '</div>';
    }
    if (o.type === 'input') {
      return sheetShell(o.title || '编辑',
        '<div class="input-sheet"><input id="me-input" value="' + escapeHTML(o.value || '') + '" placeholder="' + escapeHTML(o.title || '') + '">' +
        '<button class="btn btn-primary" data-action="save-profile-input">' + tr('保存') + '</button></div>');
    }
    if (o.type === 'time') { return '<div class="sheet-mask show" data-action="close-overlay"></div><div class="sheet show">' + timePickerHTML(o) + '</div>'; }
    if (o.type === 'deviceBind') { return deviceBindHTML(); }
    if (o.type === 'deviceAccess') { return deviceAccessHTML(); }
    if (o.type === 'mapFull') {
      return '<div class="sheet-mask show" data-action="close-overlay"></div>' +
        '<div class="map-full-overlay"><div class="map-full-head">' +
        '<button class="map-full-back" data-action="close-overlay" aria-label="' + tr('返回') + '">‹</button>' +
        mapHeaderPhotoHTML() + '<b>' + tr('物品实时地图') + '</b>' +
        '<span class="map-full-status">' + escapeHTML(locationStatusText()) + '</span>' +
        '<button data-action="close-overlay">✕ ' + tr('关闭') + '</button></div>' +
        '<div class="leaflet-map map-full-canvas" id="leaflet-map-full"></div>' + mapLayerSwitchHTML() +
        '<button class="map-locate-btn" data-action="locate-me" aria-label="' + tr('回到当前位置') + '">◎</button>' +
        '</div>';
    }
    if (o.type === 'navPlan') return navPlanHTML();
    if (o.type === 'navFull') return navFullHTML();
    if (o.type === 'itemCoord') {
      var coordItem = findItem(o.id);
      return sheetShell(tr('补充位置信息'),
        '<p class="sheet-tip">' + escapeHTML((coordItem && coordItem.name) || tr('物品')) +
        tr('：当前没有经纬度。请从高德地图查询该地点的经纬度后手动填写，系统不会自动生成坐标。') + '</p>' +
        '<div class="coord-form">' +
        '<label>' + tr('纬度') + '<input id="coord-lat" type="number" step="0.000001" placeholder="30.274085"></label>' +
        '<label>' + tr('经度') + '<input id="coord-lng" type="number" step="0.000001" placeholder="120.155070"></label></div>' +
        '<div class="coord-foot"><button class="btn" data-action="close-overlay">' + tr('取消') + '</button>' +
        '<button class="btn btn-primary" data-action="save-item-coord" data-id="' + escapeHTML(o.id) + '">' + tr('保存') + '</button></div>');
    }
    if (o.type === 'photoView') {
      return '<div class="sheet-mask show" data-action="close-overlay"></div>' +
        '<div class="photo-view-overlay"><div class="photo-view-head"><span>' + tr('查看照片') + '</span>' +
        '<button data-action="close-overlay" aria-label="' + tr('关闭') + '">✕</button></div>' +
        '<img src="' + escapeHTML(o.src || '') + '" alt="' + tr('查看照片') + '"></div>';
    }
    if (o.type === 'photoChoice') {
      return sheetShell(tr('添加照片'),
        '<div class="photo-choice"><img class="zoomable" data-action="view-photo" data-src="' + escapeHTML(o.src) + '" src="' + escapeHTML(o.src) + '" alt="">' +
        '<div class="photo-choice-tip">' + tr('直接使用原图，或自定义裁剪后添加') + '</div>' +
        '<div class="photo-choice-btns">' +
          '<button class="btn" data-action="use-photo-direct">' + tr('直接使用') + '</button>' +
          '<button class="btn btn-primary" data-action="crop-photo">' + tr('自定义裁剪') + '</button>' +
        '</div></div>');
    }
    if (o.type === 'photoCrop') {
      var c = state.crop || { src: o.src, scale: 1, x: 0, y: 0 };
      return '<div class="sheet-mask show" data-action="close-overlay"></div>' +
        '<div class="sheet show crop-sheet"><div class="sheet-handle"></div>' +
        '<div class="sheet-head"><h2>' + tr('自定义裁剪') + '</h2><button class="sheet-close" data-action="close-overlay">✕</button></div>' +
        '<div class="crop-stage" id="crop-stage"><img id="crop-img" src="' + escapeHTML(c.src) + '" draggable="false" ' +
          'style="transform:translate(' + c.x + 'px,' + c.y + 'px) scale(' + c.scale + ')"></div>' +
        '<div class="crop-tools"><button data-action="crop-zoom" data-delta="-0.15">−</button>' +
          '<input type="range" id="crop-scale" min="1" max="3" step="0.05" value="' + c.scale + '">' +
          '<button data-action="crop-zoom" data-delta="0.15">＋</button>' +
          '<button class="crop-reset" data-action="crop-reset">' + tr('重置') + '</button></div>' +
        '<div class="crop-foot"><button class="btn" data-action="close-overlay">' + tr('取消') + '</button>' +
          '<button class="btn btn-primary" data-action="crop-save">' + tr('完成裁剪') + '</button></div>' +
      '</div>';
    }
    if (o.type === 'version') {
      return sheetShell(o.title || '更新说明',
        '<p class="sheet-tip" style="line-height:1.8;white-space:pre-line">' + escapeHTML(o.body || '') + '</p>' +
        '<button class="btn btn-primary" style="width:calc(100% - 36px);margin:0 18px 16px" data-action="force-update">' + tr('刷新检查更新') + '</button>');
    }
    if (o.type === 'list' && o.key === 'deviceIcon') {
      var iconCells = o.options.map(function (op) {
        var checked = String(op.value) === String(o.value);
        return '<button class="icon-option' + (checked ? ' selected' : '') + '" data-action="pick-option" data-key="' + escapeHTML(o.key) + '" data-value="' + escapeHTML(op.value) + '">' + escapeHTML(op.label) + '</button>';
      }).join('');
      return sheetShell(tr(o.title || '请选择'), '<div class="icon-picker-grid">' + iconCells + '</div>');
    }
    if (o.type === 'list') {
      var rows = o.options.map(function (op) {
        var value = op.value;
        var checked = String(value) === String(o.value);
        return '<div class="sheet-row" data-action="pick-option" data-key="' + escapeHTML(o.key) + '" data-value="' + escapeHTML(value) + '">' +
          '<span class="row-emoji">' + (op.emoji || '') + '</span>' +
          '<span class="row-main">' + escapeHTML(tr(op.label)) + (op.sub ? '<span class="row-sub">' + escapeHTML(tr(op.sub)) + '</span>' : '') + '</span>' +
          (checked ? '<span class="row-check">✓</span>' : '') + '</div>';
      }).join('');
      return sheetShell(tr(o.title || '请选择'), '<div class="sheet-list">' + rows + '</div>');
    }
    return sheetShell(o.title || '提示',
      '<p class="sheet-tip" style="line-height:1.8;white-space:pre-line">' + escapeHTML(o.body || '') + '</p>' +
      '<button class="sheet-cancel" data-action="close-overlay">' + tr('知道了') + '</button>');
  }
  function renderOverlay() {
    var root = $('#overlay-root');
    if (state.overlay && state.sheet) { state.sheet = null; renderSheet(); }
    var mapOverlay = !!state.overlay && ['mapFull', 'navPlan', 'navFull'].indexOf(state.overlay.type) >= 0;
    if (document.body) {
      document.body.classList.toggle('map-full-open', mapOverlay);
      var coachOpen = !!(state.overlay && state.overlay.type === 'coach');
      document.body.classList.toggle('overlay-open', !!state.overlay && !coachOpen);
      document.body.classList.toggle('device-bind-open', !!(state.overlay &&
        (state.overlay.type === 'deviceBind' || state.overlay.type === 'deviceAccess')));
    }
    if (!root) return;
    destroyLeafletMap('full');
    root.innerHTML = overlayHTML();
    applyI18n(root);
    fixRenderedText(root);
    renderCallPopup();
    if (mapOverlay) setTimeout(function () { syncLeafletMap('leaflet-map-full'); }, 0);
    if (state.overlay && state.overlay.type === 'coach') setTimeout(positionCoachSpot, 0);
  }
  function openInfo(title, body) { state.overlay = { type: 'info', title: title, body: body }; renderOverlay(); }
  function openList(title, key, options, value) {
    state.overlay = { type: 'list', title: title, key: key, options: options, value: value };
    renderOverlay();
  }

  /* ---------------- 表单辅助 ---------------- */
  function syncFormDraft() {
    if (state.view !== 'form') return;
    var d = state.formDraft || (state.formDraft = {});
    var name = $('#f-name'); if (name) d.name = name.value;
    var location = $('#f-location'); if (location) d.location = location.value;
    var note = $('#f-note'); if (note) d.note = note.value;
    var cat = $('#f-folder-inline'); if (cat) d.folder = cat.value;
    var unit = $('#f-unit-inline'); if (unit) d.unit = unit.value;
    var reminder = $('#f-reminder-inline'); if (reminder) d.reminder = reminder.value;
    var restock = $('#f-restock-tag'); if (restock) d.restockTag = restock.checked;
  }
  function blankDraft(keep) {
    var old = state.formDraft || {};
    return {
      name: '', expiry: '', production: '', reminder: 7, quantity: 1,
      unit: keep && old.unit ? old.unit : '件',
      folder: keep && old.folder ? old.folder : (state.folders[0] || '食品'),
      location: '', note: '', emoji: randomAnimal(), opened: false, images: []
    };
  }
  function openForm(id) {
    if (state.view !== 'form') pushView();
    state.editingId = id || null;
    var it = id ? findItem(id) : null;
    state.formDraft = it ? Object.assign({}, it, { _originalQuantity: Number(it.quantity) || 1 }) : blankDraft(false);
    if (state.formDraft && !state.formDraft.images) {
      state.formDraft.images = state.formDraft.image ? [state.formDraft.image] : [];
    }
    if (state.formDraft && !state.formDraft.unit) state.formDraft.unit = '件';
    state.view = 'form';
    state.sheet = null;
    state.overlay = null;
    state.sidebarOpen = false;
    render();
  }
  function saveForm() {
    syncFormDraft();
    var d = state.formDraft || {};
    var name = String(d.name || '').trim();
    if (!name) { toast('请输入物品名称'); return; }
    var category = String(d.folder || '').trim() || state.folders[0] || '食品';
    if (d.categoryCustom && category && state.folders.indexOf(category) < 0) {
      state.folders.push(category);
      saveFolders();
    }
    var qty = Math.max(1, Number(d.quantity) || 1);
    var originalQty = Number(d._originalQuantity) || 0;
    var restockQty = state.editingId && d.restockTag && originalQty && qty > originalQty ? qty - originalQty : 0;
    var item = {
      id: state.editingId || uid(),
      name: name,
      emoji: d.emoji || randomAnimal(),
      images: (d.images || []).slice(),
      image: (d.images && d.images[0]) || d.image || '',
      expiry: d.expiry || '',
      production: d.production || '',
      reminder: Math.max(0, Number(d.reminder) || 0),
      quantity: qty,
      restockQty: restockQty,
      unit: String(d.unit || '').trim() || '件',
      folder: category,
      location: d.location || '',
      note: d.note || '',
      opened: !!d.opened,
      createdAt: d.createdAt || Date.now(),
      trashed: !!d.trashed
    };
    upsertItem(item);
    state.editingId = null;
    state.formDraft = null;
    state.view = 'home';
    state.multiSelect = false;
    state.selectedIds = [];
    goBack();
    toast('已保存');
  }
  function readImages(files) {
    var arr = Array.prototype.slice.call(files || []).filter(function (f) { return /^image\//.test(f.type); });
    if (!arr.length) return;
    var images = state.formDraft && state.formDraft.images ? state.formDraft.images.slice() : [];
    var total = 0;
    arr.forEach(function (file) {
      var reader = new FileReader();
      reader.onload = function () {
        images.push(String(reader.result));
        total++;
        if (total === arr.length) {
          syncFormDraft();
          state.formDraft.images = images;
          render();
          toast('已添加 ' + total + ' 张图片');
        }
      };
      reader.readAsDataURL(file);
    });
  }
  function addPhoto(src) {
    syncFormDraft();
    var d = state.formDraft || (state.formDraft = {});
    d.images = (d.images || []).concat([src]);
    d.image = d.images[0];
    render();
  }
  function updateCropTransform() {
    var c = state.crop; if (!c) return;
    var img = $('#crop-img');
    if (img) img.style.transform = 'translate(' + c.x + 'px,' + c.y + 'px) scale(' + c.scale + ')';
    var range = $('#crop-scale'); if (range) range.value = c.scale;
  }
  function clampCropPan() {
    var c = state.crop; if (!c) return;
    var img = $('#crop-img'), stage = $('#crop-stage');
    if (!img || !stage) return;
    var rect = stage.getBoundingClientRect();
    var nw = img.naturalWidth || img.width, nh = img.naturalHeight || img.height;
    if (!nw || !nh || !rect.width) return;
    var base = Math.max(rect.width / nw, rect.height / nh);
    var maxX = Math.max(0, (nw * base * c.scale - rect.width) / 2);
    var maxY = Math.max(0, (nh * base * c.scale - rect.height) / 2);
    c.x = Math.max(-maxX, Math.min(maxX, c.x));
    c.y = Math.max(-maxY, Math.min(maxY, c.y));
  }
  function setCropScale(value) {
    if (!state.crop) return;
    state.crop.scale = Math.max(1, Math.min(3, Number(value) || 1));
    clampCropPan();
    updateCropTransform();
  }
  function saveCrop() {
    var img = $('#crop-img'), stage = $('#crop-stage');
    if (!img || !stage || !state.crop) return;
    var nw = img.naturalWidth || img.width, nh = img.naturalHeight || img.height;
    var rect = stage.getBoundingClientRect();
    if (!nw || !nh || !rect.width || !rect.height) { toast('图片加载中，请稍后重试'); return; }
    var base = Math.max(rect.width / nw, rect.height / nh);
    var k = 600 / rect.width;
    var drawW = nw * base * state.crop.scale;
    var drawH = nh * base * state.crop.scale;
    var dx = (rect.width - drawW) / 2 + state.crop.x;
    var dy = (rect.height - drawH) / 2 + state.crop.y;
    var canvas = document.createElement('canvas');
    canvas.width = 600; canvas.height = 600;
    var ctx = canvas.getContext('2d');
    if (!ctx) { toast('裁剪失败，请重试'); return; }
    ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, 600, 600);
    ctx.drawImage(img, -dx * k, -dy * k, drawW * k, drawH * k);
    var data;
    try { data = canvas.toDataURL('image/jpeg', 0.86); } catch (e) { toast('裁剪失败，请重试'); return; }
    var target = state.crop.target || 'form';
    state.overlay = null; state.crop = null;
    if (target === 'avatar') {
      state.pref.avatar = data;
      savePref(); render(); toast('头像已裁剪更新');
    } else if (target === 'bind') {
      state.bindDraft = state.bindDraft || {};
      state.bindDraft.photo = data;
      state.overlay = { type: 'deviceBind' };
      renderOverlay(); toast('物品照片已裁剪');
    } else {
      addPhoto(data);
      toast('已裁剪并添加照片');
    }
  }

  /* ---------------- 操作集合 ---------------- */
  function pushView() {
    state.viewStack.push({
      view: state.view, category: state.category, categoryFrom: state.categoryFrom,
      categoryAllFromQuick: state.categoryAllFromQuick, groupCategory: state.groupCategory,
      sidebarOpen: state.sidebarOpen
    });
    if (state.viewStack.length > 20) state.viewStack.shift();
  }
  function openView(view) {
    if (state.voiceListening && view !== 'sound') stopVoiceCall();
    if (view !== state.view) pushView();
    state.view = view;
    state.sheet = null;
    state.overlay = null;
    state.sidebarOpen = false;
    state.multiSelect = false;
    state.selectedIds = [];
    state.searchFocused = false;
    state.soundAddingPreset = false;
    render();
  }
  function openFromMe(view) {
    if (state.voiceListening && view !== 'sound') stopVoiceCall();
    if (state.view !== 'me') {
      pushView();
      state.view = 'me';
      state.sidebarOpen = false;
    }
    pushView();
    state.view = view;
    state.sheet = null;
    state.overlay = null;
    state.multiSelect = false;
    state.selectedIds = [];
    state.soundAddingPreset = false;
    render();
  }
  function goBack() {
    if (state.overlay && state.overlay.type === 'coach') { finishCoach(); return; }
    if (state.overlay) { state.overlay = null; renderOverlay(); return; }
    if (state.sheet) { state.sheet = null; renderSheet(); return; }
    if (state.multiSelect) { exitMultiSelect(); return; }
    if (state.view === 'form') syncFormDraft();
    var prev = state.viewStack.pop();
    var nextView = prev ? prev.view : 'link';
    if (state.voiceListening && nextView !== 'sound') stopVoiceCall();
    if (prev) {
      state.view = nextView;
      state.category = prev.category;
      state.categoryFrom = prev.categoryFrom || '';
      state.categoryAllFromQuick = !!prev.categoryAllFromQuick;
      state.groupCategory = prev.groupCategory || '';
      state.sidebarOpen = !!prev.sidebarOpen;
    } else {
      state.view = 'link';
      state.category = 'all';
      state.categoryFrom = '';
      state.categoryAllFromQuick = false;
      state.groupCategory = '';
    }
    state.editingId = null;
    state.formDraft = null;
    state.searchFocused = false;
    render();
  }
  function setCategory(cat, from) {
    var fromSearch = state.view === 'search';
    pushView();
    state.categoryFrom = from || 'sidebar';
    state.categoryAllFromQuick = cat === 'all' && (fromSearch || from === 'quick' || from === 'sidebar' || state.categoryAllFromQuick);
    state.category = cat;
    state.view = 'home';
    state.sidebarOpen = false;
    state.multiSelect = false;
    state.selectedIds = [];
    render();
  }
  function openCategoryGroup(cat) {
    pushView();
    state.groupCategory = cat;
    state.view = 'categoryGroup';
    state.sheet = null;
    state.overlay = null;
    state.sidebarOpen = false;
    state.multiSelect = false;
    state.selectedIds = [];
    render();
  }
  function openItem(id) {
    if (state.multiSelect) { toggleSelect(id); return; }
    pushView();
    state.currentId = id;
    state.view = 'itemDetail';
    render();
  }
  function enterMultiSelect() {
    state.multiSelect = true;
    state.selectedIds = [];
    state.sheet = null;
    render();
  }
  function exitMultiSelect() {
    state.multiSelect = false;
    state.selectedIds = [];
    render();
  }
  function toggleSelect(id) {
    var idx = state.selectedIds.indexOf(id);
    if (idx >= 0) state.selectedIds.splice(idx, 1);
    else state.selectedIds.push(id);
    render();
  }
  function selectAll() {
    if (!state.multiSelect) return;
    var list = filterItems();
    state.selectedIds = state.selectedIds.length === list.length ? [] : list.map(function (it) { return it.id; });
    render();
  }
  function deleteSelected() {
    if (!state.selectedIds.length) return;
    var n = state.selectedIds.length;
    state.selectedIds.slice().forEach(function (id) { removeItem(id, false); });
    state.selectedIds = [];
    state.multiSelect = false;
    render();
    toast('已删除 ' + n + ' 项');
  }
  function editItem(id) { openForm(id); }
  function toggleOpened(id) {
    var it = findItem(id); if (!it) return;
    it.opened = !it.opened;
    upsertItem(it);
    render();
    toast(it.opened ? '已标记开封' : '已取消开封');
  }
  function trashItem(id) {
    removeItem(id, true);
    state.view = 'home';
    state.currentId = null;
    render();
    toast('已移入回收站');
  }
  function deleteItem(id) {
    removeItem(id, false);
    state.view = 'home';
    state.currentId = null;
    render();
    toast('已彻底删除');
  }
  function restoreExistingItem(id) {
    restoreItem(id);
    render();
    toast('已恢复');
  }
  function saveFolders() {
    var db = loadDB();
    db.folders = state.folders.slice();
    saveDB(db);
  }
  function addFolder() {
    var input = $('#new-folder-input');
    var name = input ? String(input.value).trim() : '';
    if (!name) { toast('请输入文件夹名称'); return; }
    if (state.folders.indexOf(name) >= 0) { toast('文件夹已存在'); return; }
    state.folders.push(name);
    saveFolders();
    render();
    toast('文件夹已添加');
  }
  function deleteFolder(folder) {
    var db = loadDB();
    db.items.forEach(function (it) { if (it.folder === folder) it.folder = '其他'; });
    saveDB(db);
    state.folders = state.folders.filter(function (f) { return f !== folder; });
    saveFolders();
    if (state.category === folder) state.category = 'all';
    render();
    toast('已删除，物品已移入其他');
  }
  function setPref(key, value) {
    if (value === 'true' || value === 'false') state.pref[key] = value === 'true';
    else state.pref[key] = value;
    savePref();
  }
  function updateSearchView() {
    var input = $('#search-input');
    if (!input) return;
    var pos = input.selectionStart;
    state.searchQuery = input.value;
    $('#app-view').innerHTML = searchHTML();
    var next = $('#search-input');
    if (next) {
      next.focus();
      try { next.setSelectionRange(pos, pos); } catch (e) {}
    }
  }
  function updateHomeSearchView() {
    var input = $('#home-search-input');
    if (!input) return;
    var pos = input.selectionStart;
    state.homeQuery = input.value;
    $('#app-view').innerHTML = homeHTML();
    var next = $('#home-search-input');
    if (next) {
      next.focus();
      try { next.setSelectionRange(pos, pos); } catch (e) {}
    }
  }
  function focusHomeSearch() {
    if (state.homeFocused) return;
    state.homeFocused = true;
    updateHomeSearchView();
  }
  function clearHomeSearch() {
    state.homeQuery = '';
    state.homeFocused = false;
    var input = $('#home-search-input'); if (input) input.blur();
    render();
  }
  function voiceTargetText(text) {
    var clean = String(text || '').trim();
    if (!clean) return;
    if (state.view === 'home') {
      state.homeQuery = clean;
      state.homeFocused = true;
      pushSearchHistory(clean);
      render();
      var hi = $('#home-search-input'); if (hi) hi.focus();
    } else {
      state.searchQuery = clean;
      state.searchFocused = true;
      pushSearchHistory(clean);
      render();
      var si = $('#search-input'); if (si) si.focus();
    }
  }
  function startVoiceSearch() {
    var SR = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SR) { toast('当前浏览器不支持语音搜索，请用 Chrome 或 Safari 打开'); return; }
    if (navigator.mediaDevices && navigator.mediaDevices.getUserMedia) {
      navigator.mediaDevices.getUserMedia({ audio: true }).then(function (stream) {
        stream.getTracks().forEach(function (t) { try { t.stop(); } catch (e) {} });
      }).catch(function () {});
    }
    var recognition = new SR();
    recognition.lang = currentLang() === 'en' ? 'en-US' : (currentLang() === 'zh-TW' ? 'zh-TW' : 'zh-CN');
    recognition.continuous = false;
    recognition.interimResults = true;
    recognition.maxAlternatives = 1;
    state.recognizing = true;
    render();
    var gotResult = false;
    recognition.onresult = function (e) {
      var finalText = '', interim = '';
      for (var i = 0; i < e.results.length; i++) {
        var r = e.results[i];
        if (r.isFinal) finalText += r[0].transcript; else interim += r[0].transcript;
      }
      var text = String(finalText || interim).replace(/[，。！？、,.!?\s]+$/, '').trim();
      if (!text) return;
      gotResult = true;
      voiceTargetText(text);
    };
    recognition.onerror = function (e) {
      state.recognizing = false;
      render();
      toast(speechErrorText(e && e.error));
    };
    recognition.onend = function () {
      state.recognizing = false;
      render();
      if (!gotResult) toast('未识别到内容，请再试一次');
    };
    try { recognition.start(); } catch (e) { state.recognizing = false; render(); toast('无法启动麦克风，请检查权限'); }
  }
  function focusSearch() {
    if (state.searchFocused) return;
    state.searchFocused = true;
    updateSearchView();
  }
  function cancelSearch() {
    state.searchQuery = '';
    state.searchFocused = false;
    var input = $('#search-input');
    if (input) input.blur();
    render();
  }
  function handleAction(action, el) {
    var id = el.getAttribute('data-id');
    var key = el.getAttribute('data-key');
    var value = el.getAttribute('data-value');
    switch (action) {
      case 'open-sidebar': state.sidebarOpen = true; renderSidebar(); break;
      case 'close-sidebar': state.sidebarOpen = false; renderSidebar(); break;
      case 'go-back': goBack(); break;
      case 'nav':
        var navView = el.getAttribute('data-view');
        if (navView === 'home') {
          state.category = 'all'; state.categoryFrom = ''; state.categoryAllFromQuick = false; state.groupCategory = '';
          state.multiSelect = false; state.selectedIds = [];
        }
        openView(navView);
        break;
      case 'call-item': callItem(); break;
      case 'call-item-by-name': callItemByName(el.getAttribute('data-name')); break;
      case 'voice-call': startVoiceCall(); break;
      case 'call-phone': callMyPhone(); break;
      case 'open-sound-settings':
        state.soundScopeItem = '';
        state.soundSettingKey = 'wake';
        openView('soundSettings');
        break;
      case 'customize-sound-item':
        var itemName = String(el.getAttribute('data-name') || '').trim();
        if (!itemName) break;
        state.soundScopeItem = itemName;
        state.soundSettingKey = 'reply';
        openView('soundSettings');
        break;
      case 'open-device-sheet': state.sheet = 'device'; renderSheet(); break;
      case 'sound-setting-tab': syncSoundSetting(); state.soundSettingKey = key; state.soundAddingPreset = false; render(); break;
      case 'sound-preset': var pv = el.getAttribute('data-value'); var pi = $('#sound-setting-value'); if (pi && pv) { pi.value = pv; syncSoundSetting(); render(); } break;
      case 'sound-add-preset':
        state.soundAddingPreset = true;
        render();
        setTimeout(function () {
          var newInput = $('#sound-new-preset-input');
          if (newInput) { newInput.focus(); newInput.select(); }
        }, 0);
        break;
      case 'sound-add-preset-save':
        var addInput = $('#sound-new-preset-input');
        var addValue = addInput ? String(addInput.value || '').trim() : '';
        if (!addValue) { toast('请先输入要新建的内容'); break; }
        var addListKey = soundListField(state.soundSettingKey);
        if (!addListKey) break;
        var addList = soundSettingList(state.soundSettingKey).slice();
        if (addList.indexOf(addValue) < 0) addList.push(addValue);
        var addScope = soundScopePref(state.soundScopeItem, true);
        if (addScope) addScope[addListKey] = addList;
        else state.pref[addListKey] = addList;
        var addField = soundField(state.soundSettingKey);
        if (addScope && addField) addScope[addField] = addValue;
        else if (addField) state.pref[addField] = addValue;
        state.soundAddingPreset = false;
        savePref();
        render();
        toast('已新建并保存');
        break;
      case 'sound-delete-preset':
        var delInput = $('#sound-new-preset-input');
        var delValue = delInput ? String(delInput.value || '').trim() : '';
        if (!delValue) { toast('请先输入要删除的内容'); break; }
        var delListKey = soundListField(state.soundSettingKey);
        if (!delListKey) break;
        var delList = soundSettingList(state.soundSettingKey).filter(function (v) { return v !== delValue; });
        var delScope = soundScopePref(state.soundScopeItem, true);
        if (delScope) delScope[delListKey] = delList;
        else state.pref[delListKey] = delList;
        state.soundAddingPreset = false;
        savePref();
        render();
        toast('已删除');
        break;
      case 'sound-add-preset-cancel':
        state.soundAddingPreset = false;
        render();
        break;
      case 'save-call-item': saveCallItem(); break;
      case 'sound-voice': saveSoundOption('soundVoice', el.getAttribute('data-value') || 'default'); render(); toast('音色已保存'); break;
      case 'sound-lang': saveSoundOption('soundLang', el.getAttribute('data-value') || 'auto'); render(); toast('识别语言已保存'); break;
      case 'save-sound-setting': syncSoundSetting(); render(); toast('声音设置已保存'); break;
      case 'preview-sound-setting':
        syncSoundSetting();
        var pkey = state.soundSettingKey;
        var scopeName = state.soundScopeItem;
        var previewText = pkey === 'welcome'
          ? tr(String(soundScopedValue('soundWelcome', DEFAULT_PREF.soundWelcome, scopeName) || ''))
          : (pkey === 'exit'
            ? tr(String(soundScopedValue('soundExit', DEFAULT_PREF.soundExit, scopeName) || ''))
            : (pkey === 'reply'
              ? soundReplyText(scopeName || ($('#sound-item-name') ? $('#sound-item-name').value : '物品'))
              : soundSettingValue(pkey, scopeName)));
        speakSystem(previewText, null, scopeName);
        break;
      case 'go-search': openView('search'); break;
      case 'focus-home-search': focusHomeSearch(); break;
      case 'clear-home-search': clearHomeSearch(); break;
      case 'focus-search': focusSearch(); break;
      case 'cancel-search': cancelSearch(); break;
      case 'voice-search': startVoiceSearch(); break;
      case 'notification-hint': case 'go-notifications': openFromMe('notifications'); break;
      case 'open-notifications': openView('notifications'); break;
      case 'notification-tab': state.notificationTab = el.getAttribute('data-tab') || 'all'; render(); break;
      case 'open-sort-sheet': state.sheet = 'sort'; renderSheet(); break;
      case 'set-sort': state.sortRule = key; state.sheet = null; render(); break;
      case 'enter-multiselect': enterMultiSelect(); break;
      case 'exit-multiselect': exitMultiSelect(); break;
      case 'toggle-select': toggleSelect(id); break;
      case 'select-all': selectAll(); break;
      case 'delete-selected': deleteSelected(); break;
      case 'set-category': setCategory(el.getAttribute('data-cat')); break;
      case 'open-stock-folder': setCategory(el.getAttribute('data-cat'), 'stock'); break;
      case 'quick-category':
        var qcat = el.getAttribute('data-cat');
        if (isMainCategory(qcat)) setCategory(qcat, 'quick'); else openCategoryGroup(qcat);
        break;
      case 'open-category-detail': openCategoryGroup(el.getAttribute('data-cat')); break;
      case 'open-prefs': case 'go-prefs': openView('prefs'); break;
      case 'go-me': openView('me'); break;
      case 'go-link': openView('link'); break;
      case 'go-tutorial': startCoach(); break;
      case 'go-password': state.passwordMode = 'change'; state.passwordAccount = (state.auth && state.auth.user) || ''; openView('password'); break;
      case 'go-achievement': openView('achievement'); break;
      case 'bt-connect': btConnect(); break;
      case 'bt-disconnect': btDisconnect(); break;
      case 'bt-play': btPlay(el.getAttribute('data-code')); break;
      case 'edit-profile':
        state.overlay = { type: 'input', title: tr(el.getAttribute('data-title') || '编辑'), field: el.getAttribute('data-key'), value: el.getAttribute('data-value') || '' };
        renderOverlay(); break;
      case 'pick-avatar': var avatarInput = $('#profile-image-file'); if (avatarInput) avatarInput.click(); break;
      case 'pref-list':
        var pkey = el.getAttribute('data-key');
        var popts = pkey === 'fontSize' ? FONT_SIZE_OPTIONS : pkey === 'fontWeight' ? FONT_WEIGHT_OPTIONS : pkey === 'theme' ? THEME_OPTIONS : LANG_OPTIONS;
        openList(tr(el.getAttribute('data-title') || '请选择'), 'pref:' + pkey, popts, state.pref[pkey]);
        break;
      case 'edit-time':
        state.overlay = { type: 'time', title: tr('通知时间'), value: state.pref.notifyTime || '09:00' };
        renderOverlay(); break;
      case 'time-step':
        if (state.overlay && state.overlay.type === 'time') {
          var tp = String(state.overlay.value || '09:00').split(':');
          var th = parseInt(tp[0], 10) || 0, tm = parseInt(tp[1], 10) || 0;
          var step = Number(el.getAttribute('data-delta')) || 0;
          if (el.getAttribute('data-part') === 'hour') th = (th + step + 24) % 24;
          else tm = (tm + step + 60) % 60;
          state.overlay.value = pad(th) + ':' + pad(tm); renderOverlay();
        }
        break;
      case 'time-ampm':
        if (state.overlay && state.overlay.type === 'time') {
          var ap = String(state.overlay.value || '09:00').split(':');
          var ah = parseInt(ap[0], 10) || 0, am = parseInt(ap[1], 10) || 0;
          ah = el.getAttribute('data-ampm') === 'pm' ? (ah % 12) + 12 : (ah % 12);
          state.overlay.value = pad(ah) + ':' + pad(am); renderOverlay();
        }
        break;
      case 'pick-device-icon':
        openList(tr('选择图标'), 'deviceIcon', ANIMAL_ICONS.map(function (a) {
          return { value: a, label: a };
        }), state.link.icon);
        break;
      case 'go-trash': setCategory('trash'); break;
      case 'manage-categories': openView('categoryManage'); break;
      case 'add-new': openForm(null); break;
      case 'cancel-form': goBack(); break;
      case 'close-sheet': state.sheet = null; renderSheet(); break;
      case 'toggle-map': state.link.mapExpanded = !state.link.mapExpanded; render(); break;
      case 'open-amap':
        var amap = locatorAmapURL();
        if (!amap) { toast('请先刷新设备位置'); break; }
        if (typeof window !== 'undefined' && window.location) window.location.href = amap;
        break;
      case 'open-map':
        var mapURL = locatorMapURL(el.getAttribute('data-map'));
        if (!mapURL) { toast('请先刷新设备位置'); break; }
        if (typeof window !== 'undefined' && window.location) window.location.href = mapURL;
        break;
      case 'find-me': showMyDistance(); break;
      case 'request-my-location': state.myGeoAutoTried = true; showMyDistance(false); break;
      case 'fullscreen-map':
        if (!state.locatorShare) { toast('请先绑定并刷新物品位置'); break; }
        state.overlay = { type: 'mapFull' };
        renderOverlay();
        break;
      case 'item-navigation': case 'select-nav-item': case 'select-device-nav':
        if (!navTarget()) { toast('设备暂无定位数据，请先刷新设备位置'); break; }
        state.navItemId = null;
        state.localNavigating = true;
        state.routeInfo = null;
        state.overlay = { type: 'navPlan' };
        render();
        if (!state.myPos) {
          toast('正在获取我的位置…');
          showMyDistance(true);
        } else {
          startAmapLocationWatch();
          refreshRouteForAll();
        }
        break;
      case 'supply-item-coord':
        state.overlay = { type: 'itemCoord', id: el.getAttribute('data-id') };
        renderOverlay();
        break;
      case 'save-item-coord':
        var saveId = el.getAttribute('data-id');
        var saveItem = findItem(saveId);
        var savedPoint = validPoint(($('#coord-lat') || {}).value, ($('#coord-lng') || {}).value);
        if (!saveItem) break;
        if (!savedPoint) { toast('请输入有效的经纬度'); break; }
        saveItem.lat = savedPoint.lat;
        saveItem.lng = savedPoint.lng;
        upsertItem(saveItem);
        state.overlay = null;
        render();
        toast('位置信息已保存');
        break;
      case 'locate-me': case 'nav-recenter':
        var locatePoint = userMapPoint();
        if (!locatePoint) { toast('请先刷新位置'); break; }
        ['small', 'full'].forEach(function (k) {
          var h = state.leaflet[k];
          if (!h || !h.map) return;
          try { h.map.setCenter([locatePoint.lng, locatePoint.lat]); h.map.setZoom(17); } catch (e) {}
        });
        state.navFollowing = true;
        state.navOverview = false;
        refreshNavFullHUD();
        toast('已回到当前位置');
        break;
      case 'stop-local-nav':
        stopGuidance(false);
        state.localNavigating = false;
        state.navItemId = null;
        state.routeInfo = null;
        stopAmapLocationWatch();
        state.overlay = null;
        render();
        toast('已结束导航');
        break;
      case 'set-nav-mode':
        var requestedMode = el.getAttribute('data-mode');
        if (!NAV_MODES[requestedMode]) break;
        stopGuidance(false);
        state.navMode = requestedMode;
        state.routeInfo = null;
        state.overlay = { type: 'navPlan' };
        refreshRouteBar();
        refreshRouteForAll();
        toast('已切换为' + NAV_MODES[requestedMode].label + '路线');
        break;
      case 'start-guidance': startGuidance(); break;
      case 'end-guidance':
        stopGuidance(false);
        state.localNavigating = false;
        state.navItemId = null;
        state.routeInfo = null;
        state.overlay = null;
        stopAmapLocationWatch();
        render();
        toast('已结束导航');
        break;
      case 'toggle-guide-voice':
        state.guideVoiceOn = !state.guideVoiceOn;
        if (!state.guideVoiceOn) { try { if (window.speechSynthesis) window.speechSynthesis.cancel(); } catch (e) {} }
        refreshNavFullHUD();
        toast(state.guideVoiceOn ? '语音播报已开启' : '语音播报已关闭');
        if (state.guideVoiceOn) speakNavigation(tr('语音播报已开启'));
        else playNavBeep();
        break;
      case 'nav-overview':
        state.navOverview = !state.navOverview;
        state.navFollowing = !state.navOverview;
        refreshNavFullHUD();
        if (!state.navOverview) {
          var backPoint = userMapPoint();
          if (backPoint) {
            ['small', 'full'].forEach(function (k) {
              var h = state.leaflet[k];
              if (!h || !h.map) return;
              try { h.map.setCenter([backPoint.lng, backPoint.lat]); h.map.setZoom(17); } catch (e) {}
            });
          }
          break;
        }
        ['small', 'full'].forEach(function (k) {
          var h = state.leaflet[k];
          if (!h || !h.map || !h.routeLines || !h.routeLines.length) return;
          var fits = h.routeLines.slice();
          (h.endMarkers || []).forEach(function (m) { fits.push(m); });
          if (h.userMarker) fits.push(h.userMarker);
          try { h.map.setFitView(fits, false, [56, 56, 96, 56]); } catch (e) {}
        });
        break;
      case 'switch-map-layer':
        state.mapLayerKind = el.getAttribute('data-layer') === 'satellite' ? 'satellite' : 'road';
        var layerButtons = document.querySelectorAll('.map-layer-switch button');
        Array.prototype.forEach.call(layerButtons, function (btn) {
          btn.classList.toggle('active', btn.getAttribute('data-layer') === state.mapLayerKind);
        });
        applyMapLayer();
        break;
      case 'map-plan':
        openInfo('地图方案', '绑定后地图按你手机当前位置规划到物品位置的路线，并可全屏查看；距离按当前位置计算。当前支持高德 / 腾讯地图；直接打开导航不需要额外密钥，如果要内嵌或调用对应路线 API，才需要申请密钥。');
        break;
      case 'save-locator-link':
        saveLocatorLink(($('#locator-link') || {}).value || '', ($('#locator-api') || {}).value || '');
        break;
      case 'refresh-locator': refreshLocator(); break;
      case 'open-locator-link':
        var target = locatorAmapURL() || state.locatorShare;
        if (!target) { toast('请先保存并刷新位置'); break; }
        if (typeof window !== 'undefined' && window.open) window.open(target, '_blank', 'noopener,noreferrer');
        break;
      case 'clear-locator-link':
        state.locatorShare = '';
        try { localStorage.removeItem(LOCATOR_KEY); } catch (e) {}
        render(); toast('已清除定位器链接');
        break;
      case 'enter-delete-mode':
        state.deleteMode = true;
        state.selectedDevices = {};
        render();
        break;
      case 'cancel-delete-mode':
        state.deleteMode = false;
        state.selectedDevices = {};
        render();
        break;
      case 'toggle-device-select':
        if (!state.deviceBind) break;
        state.selectedDevices[state.deviceBind.deviceNo] = !state.selectedDevices[state.deviceBind.deviceNo];
        render();
        break;
      case 'select-all-device':
        if (state.deviceBind) state.selectedDevices[state.deviceBind.deviceNo] = true;
        render();
        break;
      case 'confirm-delete-device':
        if (!state.deviceBind || !state.selectedDevices[state.deviceBind.deviceNo]) { toast('请先选择要删除的设备'); break; }
        clearDeviceBinding();
        break;
      case 'toggle-device-collapse': state.deviceCollapsed = !state.deviceCollapsed; render(); break;
      case 'toggle-leave-alert': toggleLeaveAlert(); break;
      case 'add-device-hint': case 'new-bind': case 'bind-device': openBindSheet('new'); break;
      case 'edit-bind': openBindSheet('edit'); break;
      case 'bind-access': openAccessSheet(); break;
      case 'bind-pick-photo': var bindFile = $('#bind-photo-file'); if (bindFile) bindFile.click(); break;
      case 'ai-recognize-item': aiRecognizeItem(); break;
      case 'save-device-bind': saveDeviceBind(); break;
      case 'save-device-access': saveDeviceAccess(); break;
      case 'device-hint': toast((el.getAttribute('data-name') || '该功能') + '在本机版为演示'); break;
      case 'me-info': openInfo(tr(el.getAttribute('data-title') || '提示'), tr(el.getAttribute('data-body') || '')); break;
      case 'toggle-me-setting':
        state.pref.meSettings[key] = !state.pref.meSettings[key];
        savePref(); render(); break;
      case 'logout': case 'logout-hint':
        try { localStorage.removeItem(AUTH_KEY); } catch (e) {}
        state.auth = null;
        state.authMode = 'login';
        state.view = 'auth';
        state.overlay = null;
        state.sheet = null;
        hideCallPopup();
        render();
        toast('已退出登录');
        break;
      case 'close-call-popup':
        if (state.voiceListening) stopVoiceCall(); else hideCallPopup();
        break;
      case 'save-profile-input':
        var inp = $('#me-input');
        var field = state.overlay ? state.overlay.field : null;
        if (inp && field) { state.pref[field] = inp.value; savePref(); }
        state.overlay = null; render(); toast('已保存'); break;
      case 'save-notify-time':
        if (state.overlay && state.overlay.value) { state.pref.notifyTime = state.overlay.value; savePref(); }
        state.overlay = null; render(); toast('已保存'); break;
      case 'save-password':
        var newPw = $('#pw-new'), confirmPw = $('#pw-confirm');
        if (!newPw || !confirmPw || !newPw.value) { toast('请填写新密码'); break; }
        if (String(newPw.value).length < 6) { toast('密码至少6位'); break; }
        if (newPw.value !== confirmPw.value) { toast('两次新密码不一致'); break; }
        var pwMap = loadPasswords();
        if (state.passwordMode === 'reset') {
          var resetUser = $('#pw-user') ? String($('#pw-user').value || '').trim() : '';
          if (!validAccount(resetUser)) { toast('请输入手机号或邮箱'); break; }
          pwMap[accountKey(resetUser)] = passwordHash(newPw.value);
          savePasswords(pwMap);
          state.auth = { user: resetUser, time: Date.now() };
          saveAuth();
          state.passwordMode = 'change';
          state.passwordAccount = '';
          if (state.tutorialDone) { state.view = 'link'; render(); }
          else startCoach();
          toast('新密码已设置');
          break;
        }
        var changeAccount = state.auth && state.auth.user;
        var storedHash = pwMap[accountKey(changeAccount)];
        var oldPw = $('#pw-old');
        if (storedHash && (!oldPw || passwordHash(oldPw.value) !== storedHash)) { toast('原密码不正确'); break; }
        pwMap[accountKey(changeAccount)] = passwordHash(newPw.value);
        savePasswords(pwMap);
        toast('密码已更新');
        goBack();
        break;
      case 'back-to-login':
        state.passwordMode = 'change';
        state.passwordAccount = '';
        state.view = 'auth';
        state.authMode = 'login';
        render();
        break;
      case 'coach-next':
      case 'tutorial-next':
        if (state.tutorialStep < tutorialSteps().length - 1) setCoachStep(state.tutorialStep + 1);
        else finishCoach();
        break;
      case 'coach-prev':
      case 'tutorial-prev':
        if (state.tutorialStep > 0) setCoachStep(state.tutorialStep - 1);
        break;
      case 'coach-skip': finishCoach(); break;
      case 'coach-goto': setCoachStep(Number(el.getAttribute('data-step')) || 0); break;
      case 'auth-mode':
        state.authMode = el.getAttribute('data-mode') === 'register' ? 'register' : 'login';
        render();
        break;
      case 'forgot-password':
        state.passwordMode = 'reset';
        state.passwordAccount = $('#auth-user') ? String($('#auth-user').value || '').trim() : (state.auth && state.auth.user) || '';
        state.view = 'password';
        render();
        break;
      case 'auth-submit':
        var regMode = state.authMode === 'register';
        var authUser = $('#auth-user') ? String($('#auth-user').value || '').trim() : '';
        var authPass = $('#auth-pass') ? String($('#auth-pass').value || '') : '';
        if (!authUser) { toast('请输入手机号或邮箱'); break; }
        var authIsPhone = /^1[3-9]\d{9}$/.test(authUser);
        var authIsEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(authUser);
        if (!authIsPhone && !authIsEmail) { toast('请输入手机号或邮箱'); break; }
        if (!authPass) { toast('请输入密码'); break; }
        if (regMode) {
          var authPass2 = $('#auth-pass2') ? String($('#auth-pass2').value || '') : '';
          if (authPass !== authPass2) { toast('两次密码不一致'); break; }
          if (authPass.length < 6) { toast('密码至少6位'); break; }
          var regPwMap = loadPasswords();
          regPwMap[accountKey(authUser)] = passwordHash(authPass);
          savePasswords(regPwMap);
          state.auth = { user: authUser, time: Date.now() };
          state.tutorialDone = false;
          saveAuth();
          saveTutorialDone();
          toast('注册成功');
          startCoach();
        } else {
          var loginPwMap = loadPasswords();
          var loginHash = loginPwMap[accountKey(authUser)];
          if (loginHash && loginHash !== passwordHash(authPass)) { toast('密码不正确'); break; }
          if (!loginHash) { loginPwMap[accountKey(authUser)] = passwordHash(authPass); savePasswords(loginPwMap); }
          state.auth = state.auth && state.auth.user === authUser ? state.auth : { user: authUser, time: Date.now() };
          saveAuth();
          toast('登录成功');
          if (state.tutorialDone) { state.view = 'link'; render(); }
          else startCoach();
        }
        break;
      case 'toggle-compact': state.compact = !state.compact; render(); break;
      case 'toggle-detail-collapse': state.detailCollapsed = !state.detailCollapsed; render(); break;
      case 'set-frame':
        var kind = el.getAttribute('data-kind') || 'card';
        var frameName = el.getAttribute('data-frame');
        if (kind === 'frame') { state.pref.avatarFrame = frameName; toast('头像框已更新'); }
        else if (kind === 'animal') { state.pref.animalFrame = frameName; toast('动物头像框已更新'); }
        else { state.pref.frame = frameName; toast('卡面已更新'); }
        savePref(); render(); break;
      case 'register-submit':
        toast('注册信息已保存');
        state.auth = { user: '本机用户', time: Date.now() };
        saveAuth();
        state.tutorialDone = false;
        saveTutorialDone();
        startCoach();
        break;
      case 'open-item': openItem(id); break;
      case 'edit-item': editItem(id); break;
      case 'toggle-item-opened': toggleOpened(id); break;
      case 'trash-item': trashItem(id); break;
      case 'delete-item': deleteItem(id); break;
      case 'restore-item': restoreExistingItem(id); break;
      case 'pick-image': var fileInput = $('#f-image-file'); if (fileInput) fileInput.click(); break;
      case 'use-photo-direct':
        if (state.overlay && state.overlay.src) {
          var src = state.overlay.src, target = state.overlay.target || 'form';
          state.overlay = null;
          renderOverlay();
          if (target === 'avatar') { state.pref.avatar = src; savePref(); render(); toast('头像已更新'); }
          else if (target === 'bind') {
            state.bindDraft = state.bindDraft || {};
            state.bindDraft.photo = src;
            state.overlay = { type: 'deviceBind' };
            renderOverlay(); toast('已添加物品照片');
          }
          else { addPhoto(src); toast('已添加照片'); }
        }
        break;
      case 'crop-photo':
        if (state.overlay && state.overlay.src) {
          var cropTarget = state.overlay.target || 'form';
          state.crop = { src: state.overlay.src, scale: 1, x: 0, y: 0, target: cropTarget };
          state.overlay = { type: 'photoCrop', src: state.overlay.src, target: cropTarget };
          renderOverlay();
        }
        break;
      case 'crop-zoom':
        setCropScale((state.crop ? state.crop.scale : 1) + (Number(el.getAttribute('data-delta')) || 0));
        break;
      case 'crop-reset':
        if (state.crop) { state.crop.scale = 1; state.crop.x = 0; state.crop.y = 0; updateCropTransform(); }
        break;
      case 'crop-save': saveCrop(); break;
      case 'view-photo':
        state.overlay = { type: 'photoView', src: el.getAttribute('data-src') || '' };
        render();
        break;
      case 'remove-photo':
        syncFormDraft();
        if (state.formDraft && state.formDraft.images) {
          state.formDraft.images.splice(Number(el.getAttribute('data-index')), 1);
          render();
        }
        break;
      case 'qty-plus':
        syncFormDraft();
        state.formDraft.quantity = Math.max(1, (Number(state.formDraft.quantity) || 1) + 1);
        render(); break;
      case 'qty-minus':
        syncFormDraft();
        state.formDraft.quantity = Math.max(1, (Number(state.formDraft.quantity) || 1) - 1);
        render(); break;
      case 'set-location':
        syncFormDraft();
        state.formDraft.location = el.getAttribute('data-value') || '';
        render(); break;
      case 'pick-date':
        syncFormDraft();
        var field = el.getAttribute('data-field');
        var picked = (state.formDraft || {})[field] || '';
        state.overlay = {
          type: 'date', field: field, value: picked,
          month: picked ? new Date(picked + 'T00:00:00') : new Date()
        };
        renderOverlay();
        break;
      case 'date-prev':
        if (state.overlay && state.overlay.month) {
          state.overlay.month = new Date(state.overlay.month.getFullYear(), state.overlay.month.getMonth() - 1, 1);
          renderOverlay();
        }
        break;
      case 'date-next':
        if (state.overlay && state.overlay.month) {
          state.overlay.month = new Date(state.overlay.month.getFullYear(), state.overlay.month.getMonth() + 1, 1);
          renderOverlay();
        }
        break;
      case 'date-select-day':
        if (state.overlay) { state.overlay.value = el.getAttribute('data-date'); renderOverlay(); }
        break;
      case 'cancel-date': state.overlay = null; render(); break;
      case 'clear-date':
        if (state.overlay) { state.overlay.value = ''; renderOverlay(); }
        break;
      case 'confirm-date':
        syncFormDraft();
        if (state.formDraft && state.overlay) state.formDraft[state.overlay.field] = state.overlay.value || '';
        state.overlay = null; render(); break;
      case 'pick-reminder':
        syncFormDraft();
        var reminderOpts = [0, 1, 2, 3, 7, 15, 30].map(function (n) {
          return { value: n, label: n === 0 ? '到期当天' : n + ' 天前' };
        }).concat([{ value: '自定义', label: '自定义天数' }]);
        openList('过期提醒', 'reminder', reminderOpts, state.formDraft.reminderCustom ? '自定义' : state.formDraft.reminder);
        break;
      case 'pick-category':
        syncFormDraft();
        openList('选择分类', 'folder', state.folders.concat(['自定义分类']).map(function (f) {
          return { value: f, label: f };
        }), state.formDraft.categoryCustom ? '自定义分类' : state.formDraft.folder);
        break;
      case 'pick-unit':
        syncFormDraft();
        openList('选择单位', 'unit', UNITS.map(function (u) {
          return { value: u, label: u };
        }), state.formDraft.unitCustom ? '自定义' : state.formDraft.unit);
        break;
      case 'pick-option':
        if (key && key.indexOf('pref:') === 0) {
          var prefKey = key.slice(5);
          state.pref[prefKey] = value;
          savePref(); applyTheme(); state.overlay = null; render(); break;
        }
        if (key === 'deviceIcon') {
          state.link.icon = value; state.overlay = null; render(); break;
        }
        syncFormDraft();
        if (key === 'folder' && value === '自定义分类') {
          state.formDraft.categoryCustom = true; state.formDraft.folder = '';
        } else if (key === 'folder') {
          state.formDraft.categoryCustom = false; state.formDraft.folder = value;
        } else if (key === 'unit' && value === '自定义') {
          state.formDraft.unitCustom = true; state.formDraft.unit = '';
        } else if (key === 'unit') {
          state.formDraft.unitCustom = false; state.formDraft.unit = value;
        } else if (key === 'reminder' && value === '自定义') {
          state.formDraft.reminderCustom = true; state.formDraft.reminder = '';
        } else if (key === 'reminder') {
          state.formDraft.reminderCustom = false; state.formDraft.reminder = Number(value);
        } else {
          state.formDraft[key] = value;
        }
        state.overlay = null; render(); break;
      case 'save-form': saveForm(); break;
      case 'close-overlay':
        var closingMapOverlay = !!state.overlay && ['mapFull', 'navPlan', 'navFull'].indexOf(state.overlay.type) >= 0;
        if (state.overlay && (state.overlay.type === 'navPlan' || state.overlay.type === 'navFull')) {
          stopGuidance(false);
          state.localNavigating = false;
          state.navItemId = null;
          state.routeInfo = null;
          stopAmapLocationWatch();
        }
        state.overlay = null;
        if (closingMapOverlay) render(); else renderOverlay();
        break;
      case 'clear-search': state.searchQuery = ''; render(); break;
      case 'clear-search-history': state.searchHistory = []; saveSearchHistory(); render(); toast('已清空搜索历史'); break;
      case 'toggle-search-history': state.searchHistoryExpanded = !state.searchHistoryExpanded; render(); break;
      case 'toggle-me-card':
        var cardKey = el.getAttribute('data-card');
        if (cardKey) { state.meCollapsed[cardKey] = !state.meCollapsed[cardKey]; render(); }
        break;
      case 'back-to-all': state.category = 'all'; state.categoryFrom = ''; state.categoryAllFromQuick = true; state.sidebarOpen = false; state.multiSelect = false; state.selectedIds = []; render(); break;
      case 'go-alerts': case 'open-alerts': openView('alerts'); break;
      case 'delete-alert':
        var aid = el.getAttribute('data-id');
        if (aid) {
          state.alertDeletedIds = state.alertDeletedIds || [];
          if (state.alertDeletedIds.indexOf(aid) < 0) state.alertDeletedIds.push(aid);
          saveDeletedAlerts();
          render();
          toast('提醒已删除，物品已保留');
        }
        break;
      case 'search-term': state.searchQuery = el.getAttribute('data-term') || el.textContent; state.searchFocused = true; render(); break;
      case 'set-pref': setPref(key, value); render(); break;
      case 'toggle-pref': setPref(key, !state.pref[key]); render(); break;
      case 'add-folder': addFolder(); break;
      case 'delete-folder': deleteFolder(el.getAttribute('data-folder')); break;
      case 'show-version':
        var isEnglish = currentLang() === 'en';
        var text = APP_VERSION_CHANGELOG.map(function (c) {
          var e = isEnglish ? CHANGELOG_EN[c.version] : null;
          var title = e ? e.title : tr(c.title);
          var items = e ? e.items : c.items.map(function (s) { return tr(s); });
          return 'v' + c.version + ' · ' + c.date + '\n' + title + '\n- ' + items.join('\n- ');
        }).join('\n\n');
        state.overlay = { type: 'version', title: tr('更新说明'), body: text };
        renderOverlay();
        break;
      case 'force-update':
        var target = (window.location && window.location.pathname ? window.location.pathname : './') + '?v=' + Date.now();
        if ('serviceWorker' in navigator && navigator.serviceWorker.getRegistration) {
          navigator.serviceWorker.getRegistration().then(function (reg) {
            if (!reg) return null;
            return reg.update().catch(function () {}).then(function () {
              if (reg.waiting && reg.waiting.postMessage) reg.waiting.postMessage({ type: 'SKIP_WAITING' });
            });
          }).catch(function () {});
        }
        toast('正在检查更新…');
        setTimeout(function () { window.location.href = target; }, 400);
        break;
      default: break;
    }
  }

  /* ---------------- 事件绑定 ---------------- */
  function bindEvents() {
    document.addEventListener('click', function (e) {
      if (!e.target || !e.target.closest) return;
      var el = e.target.closest('[data-action]');
      if (!el) return;
      vibrate();
      handleAction(el.getAttribute('data-action'), el);
    });
    var cropDrag = null;
    document.addEventListener('pointerdown', function (e) {
      if (!e.target || !e.target.closest || !state.crop) return;
      var stage = e.target.closest('#crop-stage');
      if (!stage) return;
      cropDrag = { x: e.clientX, y: e.clientY, ox: state.crop.x, oy: state.crop.y };
      if (stage.setPointerCapture) { try { stage.setPointerCapture(e.pointerId); } catch (err) {} }
      e.preventDefault();
    });
    document.addEventListener('pointermove', function (e) {
      if (!cropDrag || !state.crop) return;
      state.crop.x = cropDrag.ox + (e.clientX - cropDrag.x);
      state.crop.y = cropDrag.oy + (e.clientY - cropDrag.y);
      clampCropPan(); updateCropTransform();
    });
    document.addEventListener('pointerup', function () { cropDrag = null; });
    document.addEventListener('pointercancel', function () { cropDrag = null; });
    document.addEventListener('focus', function (e) {
      if (e.target && e.target.id === 'search-input') focusSearch();
      if (e.target && e.target.id === 'home-search-input') focusHomeSearch();
    }, true);
    document.addEventListener('input', function (e) {
      if (e.target && e.target.id === 'search-input') updateSearchView();
      if (e.target && e.target.id === 'home-search-input') updateHomeSearchView();
      if (e.target && e.target.id === 'crop-scale') setCropScale(e.target.value);
    });
    document.addEventListener('keydown', function (e) {
      if (e.key !== 'Enter') return;
      if (e.target && e.target.id === 'search-input') {
        pushSearchHistory(e.target.value);
        e.preventDefault();
      } else if (e.target && e.target.id === 'home-search-input') {
        pushSearchHistory(e.target.value);
        e.preventDefault();
        if (e.target.blur) e.target.blur();
      } else if (e.target && e.target.id === 'new-folder-input') {
        addFolder();
        e.preventDefault();
      }
    });
    document.addEventListener('change', function (e) {
      if (e.target && e.target.id === 'f-image-file') {
        var files = e.target.files;
        if (files && files.length > 1) { readImages(files); e.target.value = ''; return; }
        if (files && files.length === 1) {
          var fr = new FileReader();
          fr.onload = function () {
            state.overlay = { type: 'photoChoice', src: String(fr.result) };
            renderOverlay();
          };
          fr.readAsDataURL(files[0]);
        }
        e.target.value = '';
      }
      if (e.target && e.target.id === 'profile-image-file' && e.target.files && e.target.files[0]) {
        var avatarFile = e.target.files[0];
        var avatarReader = new FileReader();
        avatarReader.onload = function () {
          state.overlay = { type: 'photoChoice', src: String(avatarReader.result), target: 'avatar' };
          renderOverlay();
        };
        avatarReader.readAsDataURL(avatarFile);
        e.target.value = '';
      }
      if (e.target && e.target.id === 'bind-item-select') {
        var bindDraft = syncBindDraft();
        var picked = findItem(bindDraft.selectedId);
        if (picked) {
          bindDraft.name = picked.name || bindDraft.name || '';
          bindDraft.photo = picked.image || bindDraft.photo || '';
        }
        renderOverlay();
      }
      if (e.target && e.target.id === 'bind-photo-file' && e.target.files && e.target.files[0]) {
        syncBindDraft();
        state.bindDraft.aiFileName = e.target.files[0].name || '';
        var bindReader = new FileReader();
        bindReader.onload = function () {
          state.overlay = { type: 'photoChoice', src: String(bindReader.result), target: 'bind' };
          renderOverlay();
        };
        bindReader.readAsDataURL(e.target.files[0]);
        e.target.value = '';
      }
    });
    document.addEventListener('focusin', function (e) {
      if (document.body && e.target && /^(INPUT|TEXTAREA)$/.test(e.target.tagName)) document.body.classList.add('keyboard-open');
    });
    document.addEventListener('focusout', function () {
      setTimeout(function () {
        if (!document.body || !document.activeElement || !/^(INPUT|TEXTAREA)$/.test(document.activeElement.tagName)) {
          document.body.classList.remove('keyboard-open');
        }
      }, 120);
    });
  }

  /* ---------------- 启动 ---------------- */
  function init() {
    var db = loadDB();
    state.pref = loadPref();
    var extras = Array.isArray(db.folders)
      ? db.folders.filter(function (f) { return DEFAULT_CATEGORIES.indexOf(f) < 0 && f !== '通用'; })
      : [];
    state.folders = DEFAULT_CATEGORIES.concat(extras.filter(function (f, i, a) { return a.indexOf(f) === i; }));
    if (JSON.stringify(db.folders || []) !== JSON.stringify(state.folders)) {
      db.folders = state.folders.slice();
      saveDB(db);
    }
    state.searchHistory = loadSearchHistory();
    try {
      var rawAlerts = localStorage.getItem(ALERT_KEY);
      var parsedAlerts = rawAlerts ? JSON.parse(rawAlerts) : [];
      state.alertDeletedIds = Array.isArray(parsedAlerts) ? parsedAlerts : (rawAlerts ? [rawAlerts] : []);
    } catch (e) { state.alertDeletedIds = []; }
    loadLocatorLink();
    loadDeviceBind();
    loadDeviceApi();
    state.auth = loadAuth();
    state.tutorialDone = loadTutorialDone();
    var autoCoach = false;
    if (!state.auth) {
      state.view = 'auth';
      state.authMode = 'login';
    } else if (typeof window !== 'undefined' && window.location && window.location.hash !== '#register' && !state.tutorialDone) {
      autoCoach = true;
    }
    if (typeof window !== 'undefined' && window.location && window.location.hash === '#register' && state.auth) state.view = 'register';
    bindEvents();
    applyTheme();
    render();
    if (autoCoach) startCoach(0);
    if (state.leaveAlertEnabled) startLeaveAlertWatch();
  }

  init();
})();
