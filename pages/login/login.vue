<template>
	<view class="wrap">
		<view class="brand">
			<text class="logo">🤸</text>
			<text class="name">体育小程序</text>
			<text class="slogan">让运动更简单</text>
		</view>
		<view class="card">
			<input class="input" :value="username" @input="onUsername" placeholder="用户名" />
			<input class="input" :value="password" password @input="onPassword" placeholder="密码" />
			<button class="btn" @tap="doLogin">登 录</button>
			<view class="link" @tap="goRegister">没有账号?去注册</view>
		</view>
	</view>
</template>

<script>
import request from '../../utils/request.js';

export default {
	data() {
		return {
			username: '',
			password: ''
		};
	},
	onLoad() {
		if (uni.getStorageSync('token')) {
			uni.switchTab({ url: '/pages/home/home' });
		}
	},
	methods: {
		onUsername(e) {
			this.username = e.detail.value;
		},
		onPassword(e) {
			this.password = e.detail.value;
		},
		async doLogin() {
			if (!this.username || !this.password) {
				uni.showToast({ title: '请输入用户名和密码', icon: 'none' });
				return;
			}
			try {
				const user = await request('/user/login?username=' + this.username + '&password=' + this.password, 'POST');
				uni.setStorageSync('token', user.token);
				uni.setStorageSync('user', user);
				uni.showToast({ title: '登录成功', icon: 'success' });
				setTimeout(() => {
					uni.switchTab({ url: '/pages/home/home' });
				}, 500);
			} catch (e) {
				// 失败提示已在 request 里统一处理
			}
		},
		goRegister() {
			uni.navigateTo({ url: '/pages/register/register' });
		}
	}
};
</script>

<style>
.wrap {
	min-height: 100vh;
	padding: 120rpx 50rpx 60rpx;
	background: linear-gradient(160deg, #4f8cff 0%, #22d3ee 100%);
	box-sizing: border-box;
}
.brand {
	display: flex;
	flex-direction: column;
	align-items: center;
	margin-bottom: 70rpx;
}
.logo { font-size: 100rpx; }
.name { font-size: 48rpx; font-weight: bold; color: #fff; margin-top: 16rpx; letter-spacing: 4rpx; }
.slogan { font-size: 26rpx; color: rgba(255, 255, 255, 0.85); margin-top: 10rpx; }
.card {
	background: #fff;
	border-radius: 24rpx;
	padding: 50rpx 40rpx;
	box-shadow: 0 12rpx 40rpx rgba(0, 0, 0, 0.12);
}
.input {
	background: #f5f7fa;
	border: none;
	border-radius: 14rpx;
	padding: 24rpx 28rpx;
	margin-bottom: 28rpx;
	font-size: 30rpx;
}
.btn {
	background: linear-gradient(135deg, #4f8cff 0%, #22d3ee 100%);
	color: #fff;
	border-radius: 14rpx;
	font-size: 32rpx;
	letter-spacing: 6rpx;
	margin-top: 10rpx;
}
.link { text-align: center; color: #4f8cff; margin-top: 30rpx; font-size: 26rpx; }
</style>
