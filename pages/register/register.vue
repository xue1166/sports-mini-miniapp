<template>
	<view class="wrap">
		<view class="brand">
			<text class="logo">🤸</text>
			<text class="name">注册账号</text>
		</view>
		<view class="card">
			<radio-group class="role" @change="onRoleChange">
				<label class="role-item"><radio value="teacher" color="#4f8cff" :checked="role === 'teacher'" />老师</label>
				<label class="role-item"><radio value="parent" color="#4f8cff" :checked="role === 'parent'" />家长</label>
			</radio-group>
			<input class="input" :value="username" @input="onUsername" placeholder="用户名" />
			<input class="input" :value="password" password @input="onPassword" placeholder="密码" />
			<input class="input" :value="password2" password @input="onPassword2" placeholder="确认密码" />
			<input class="input" :value="phone" @input="onPhone" placeholder="手机号" />
			<button class="btn" @tap="doRegister">注 册</button>
			<view class="link" @tap="goLogin">已有账号?去登录</view>
		</view>
	</view>
</template>

<script>
import request from '../../utils/request.js';

export default {
	data() {
		return {
			role: 'teacher',
			username: '',
			password: '',
			password2: '',
			phone: ''
		};
	},
	methods: {
		onRoleChange(e) {
			this.role = e.detail.value;
		},
		onUsername(e) {
			this.username = e.detail.value;
		},
		onPassword(e) {
			this.password = e.detail.value;
		},
		onPassword2(e) {
			this.password2 = e.detail.value;
		},
		onPhone(e) {
			this.phone = e.detail.value;
		},
		async doRegister() {
			if (this.password !== this.password2) {
				uni.showToast({ title: '两次密码不一致', icon: 'none' });
				return;
			}
			if (!this.username || !this.password) {
				uni.showToast({ title: '请填写用户名和密码', icon: 'none' });
				return;
			}
			try {
				await request('/user/register?username=' + this.username + '&password=' + this.password + '&phone=' + this.phone + '&role=' + this.role, 'POST');
				uni.showToast({ title: '注册成功', icon: 'success' });
				setTimeout(() => uni.navigateBack(), 500);
			} catch (e) {
				// 失败提示已在 request 里统一处理
			}
		},
		goLogin() {
			uni.navigateBack();
		}
	}
};
</script>

<style>
.wrap {
	min-height: 100vh;
	padding: 100rpx 50rpx 60rpx;
	background: linear-gradient(160deg, #4f8cff 0%, #22d3ee 100%);
	box-sizing: border-box;
}
.brand {
	display: flex;
	flex-direction: column;
	align-items: center;
	margin-bottom: 50rpx;
}
.logo { font-size: 90rpx; }
.name { font-size: 44rpx; font-weight: bold; color: #fff; margin-top: 12rpx; letter-spacing: 4rpx; }
.card {
	background: #fff;
	border-radius: 24rpx;
	padding: 50rpx 40rpx;
	box-shadow: 0 12rpx 40rpx rgba(0, 0, 0, 0.12);
}
.role { display: flex; justify-content: center; margin-bottom: 30rpx; }
.role-item { margin: 0 30rpx; font-size: 30rpx; }
.input {
	background: #f5f7fa;
	border: none;
	border-radius: 14rpx;
	padding: 24rpx 28rpx;
	margin-bottom: 24rpx;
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
