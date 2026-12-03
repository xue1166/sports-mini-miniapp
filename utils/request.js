// 统一请求封装:自动加 token、自动解后端 Result 格式
const BASE_URL = 'http://localhost:8080';

function request(url, method = 'GET', data = null) {
    return new Promise((resolve, reject) => {
        const header = {
            'Authorization': 'Bearer ' + (uni.getStorageSync('token') || '')
        };
        if (data) {
            header['Content-Type'] = 'application/json';
        }
        uni.request({
            url: BASE_URL + url,
            method: method,
            data: data,
            header: header,
            success: (res) => {
                const body = res.data;
                // 后端统一返回 { code, message, data }
                if (body && body.code === 200) {
                    resolve(body.data);
                } else if (body) {
                    uni.showToast({ title: body.message || '操作失败', icon: 'none' });
                    reject(body);
                } else {
                    uni.showToast({ title: '服务器返回异常', icon: 'none' });
                    reject(res);
                }
            },
            fail: (err) => {
                uni.showToast({ title: '网络错误,请确认后端已启动', icon: 'none' });
                reject(err);
            }
        });
    });
}

export default request;
