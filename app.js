/* ============================================
   屿聊 — 应用脚本
   功能：
     1. 静态消息渲染
     2. 发送消息（点击按钮 / 回车键）
     3. 输入框清空 & 发送按钮状态
     4. 状态栏时间动态更新
     5. PWA Service Worker 注册
   ============================================ */

'use strict';

/* ---------- DOM 引用 ---------- */
const chatContainer  = document.getElementById('chat');
const chatList       = document.getElementById('chatList');
const messageInput   = document.getElementById('messageInput');
const sendBtn        = document.getElementById('sendBtn');
const statusTimeEl   = document.getElementById('statusTime');

/* ---------- 静态消息数据 ---------- */
const messages = [
    { id: 1, type: 'received', text: '你好呀！',               time: '12:30', avatar: '张' },
    { id: 2, type: 'sent',     text: '嗨！',                   time: '12:35' },
    { id: 3, type: 'received', text: '今天天气真不错呢～',     time: '12:36', avatar: '张' },
    { id: 4, type: 'sent',     text: '是啊，适合出去走走',     time: '12:38' },
    { id: 5, type: 'received', text: '要不要一起去公园？',     time: '12:40', avatar: '张' },
    { id: 6, type: 'sent',     text: '好啊，几点出发？',       time: '12:42' },
];

let nextId = 7;

/* ============================================
   工具函数
   ============================================ */

/**
 * 格式化当前时间为 HH:MM
 * @param {Date} date
 * @returns {string}
 */
function formatTime(date) {
    const h = String(date.getHours()).padStart(2, '0');
    const m = String(date.getMinutes()).padStart(2, '0');
    return `${h}:${m}`;
}

/**
 * 滚动聊天区域到底部
 */
function scrollToBottom() {
    requestAnimationFrame(() => {
        chatContainer.scrollTop = chatContainer.scrollHeight;
    });
}

/* ============================================
   渲染函数
   ============================================ */

/**
 * 创建单条消息 DOM 元素
 * @param {Object} msg 消息对象
 * @returns {HTMLElement}
 */
function createMessageElement(msg) {
    const wrapper = document.createElement('div');
    wrapper.className = `chat-message chat-message--${msg.type}`;

    // 对方消息：显示头像
    if (msg.type === 'received') {
        const avatar = document.createElement('div');
        avatar.className = 'chat-message__avatar';
        avatar.textContent = msg.avatar || '?';
        wrapper.appendChild(avatar);
    }

    // 消息内容容器（气泡 + 时间）
    const content = document.createElement('div');
    content.className = 'chat-message__content';

    // 气泡
    const bubble = document.createElement('div');
    bubble.className = `chat-message__bubble chat-message__bubble--${msg.type}`;
    bubble.textContent = msg.text;
    content.appendChild(bubble);

    // 时间戳
    const time = document.createElement('span');
    time.className = 'chat-message__time';
    time.textContent = msg.time;
    content.appendChild(time);

    wrapper.appendChild(content);
    return wrapper;
}

/**
 * 渲染全部初始消息
 */
function renderAllMessages() {
    chatList.innerHTML = '';
    messages.forEach(msg => {
        chatList.appendChild(createMessageElement(msg));
    });
    scrollToBottom();
}

/* ============================================
   交互逻辑
   ============================================ */

/**
 * 发送消息
 */
function sendMessage() {
    const text = messageInput.value.trim();
    if (!text) return;

    const newMsg = {
        id: nextId++,
        type: 'sent',
        text: text,
        time: formatTime(new Date()),
    };

    // 更新数据 & 追加 DOM
    messages.push(newMsg);
    chatList.appendChild(createMessageElement(newMsg));

    // 清空输入 & 更新按钮状态 & 滚到底部
    messageInput.value = '';
    updateSendButtonState();
    scrollToBottom();
}

/**
 * 根据输入框内容更新发送按钮可用状态
 */
function updateSendButtonState() {
    sendBtn.disabled = messageInput.value.trim().length === 0;
}

/* ============================================
   状态栏时间
   ============================================ */
function updateStatusTime() {
    statusTimeEl.textContent = formatTime(new Date());
}

/* ============================================
   事件绑定
   ============================================ */

// 发送按钮点击
sendBtn.addEventListener('click', sendMessage);

// 输入框回车发送
messageInput.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' && !e.isComposing) {
        e.preventDefault();
        sendMessage();
    }
});

// 输入框内容变化 → 更新按钮状态
messageInput.addEventListener('input', updateSendButtonState);

/* ============================================
   初始化
   ============================================ */

// 1. 状态栏时间 + 每分钟刷新
updateStatusTime();
setInterval(updateStatusTime, 60000);

// 2. 渲染消息
renderAllMessages();

/* ============================================
   PWA Service Worker 注册
   ============================================ */
if ('serviceWorker' in navigator) {
    window.addEventListener('load', () => {
        navigator.serviceWorker.register('sw.js')
            .then(reg => console.log('[PWA] Service Worker 已注册:', reg.scope))
            .catch(err => console.warn('[PWA] Service Worker 注册失败:', err));
    });
}
