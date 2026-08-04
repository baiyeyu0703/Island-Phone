/* ============================================
   屿聊 — Service Worker（空壳）
   仅实现 install / activate 生命周期，
   不做任何缓存策略与离线资源管理。
   后续可在此基础上扩展：
     - 缓存静态资源（Cache API）
     - 离线降级
     - 后台同步等
   ============================================ */

const CACHE_NAME = 'yuliao-cache-v1';

// 安装阶段：预留给后续缓存逻辑
self.addEventListener('install', (event) => {
    console.log('[SW] Install event fired');
    // 立即激活，跳过等待
    self.skipWaiting();
});

// 激活阶段：清理旧缓存（占位逻辑）
self.addEventListener('activate', (event) => {
    console.log('[SW] Activate event fired');

    event.waitUntil(
        caches.keys().then((cacheNames) => {
            return Promise.all(
                cacheNames
                    .filter((name) => name !== CACHE_NAME)
                    .map((name) => caches.delete(name))
            );
        })
    );

    // 立即接管所有客户端
    self.clients.claim();
});
