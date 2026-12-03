<template>
	<view class="page">
		<view class="header">
			<text class="header-title">🤸 体育小程序</text>
		</view>

		<!-- 老师:上传视频 -->
		<view v-if="isTeacher" class="card">
			<view class="card-title">📤 上传视频</view>
			<input class="input" :value="vTitle" @input="onTitle" placeholder="视频标题(如 篮球教学)" />
			<view class="btn-row">
				<button class="btn-ghost" @tap="chooseVideo">选择视频</button>
				<button class="btn" @tap="uploadVideo">上传</button>
			</view>
		</view>

		<!-- 视频列表 -->
		<view class="card">
			<view class="card-title">🎬 优秀视频</view>
			<view v-for="v in videos" :key="v.id" class="video-card">
				<video class="video" :src="videoUrl(v.filename)" controls></video>
				<view class="video-info">
					<text class="video-title">{{ v.title }}</text>
					<button v-if="isTeacher" class="btn-del" @tap="delVideo(v.id)">删除</button>
				</view>
			</view>
			<view v-if="videos.length === 0" class="empty">暂无视频</view>
		</view>
	</view>
</template>

<script>
import request from '../../utils/request.js';

const BASE = 'http://localhost:8080';

export default {
	data() {
		return {
			me: {},
			isTeacher: false,
			videos: [],
			vTitle: '',
			videoPath: ''
		};
	},
	onShow() {
		this.me = uni.getStorageSync('user') || {};
		this.isTeacher = this.me.role === 'teacher';
		this.loadVideos();
	},
	methods: {
		onTitle(e) {
			this.vTitle = e.detail.value;
		},
		videoUrl(f) {
			return BASE + '/uploads/' + f;
		},
		async loadVideos() {
			try {
				this.videos = await request('/video/list') || [];
			} catch (e) {}
		},
		chooseVideo() {
			uni.chooseVideo({
				sourceType: ['album', 'camera'],
				success: (res) => {
					this.videoPath = res.tempFilePath;
					uni.showToast({ title: '已选择视频', icon: 'none' });
				}
			});
		},
		uploadVideo() {
			if (!this.vTitle) { uni.showToast({ title: '请填标题', icon: 'none' }); return; }
			if (!this.videoPath) { uni.showToast({ title: '请先选择视频', icon: 'none' }); return; }
			uni.uploadFile({
				url: BASE + '/video/upload',
				filePath: this.videoPath,
				name: 'file',
				formData: { title: this.vTitle },
				header: { 'Authorization': 'Bearer ' + uni.getStorageSync('token') },
				success: (res) => {
					let msg = '上传完成';
					try { const body = JSON.parse(res.data); msg = body.message || msg; } catch (e) {}
					uni.showToast({ title: msg, icon: 'none' });
					this.vTitle = '';
					this.videoPath = '';
					this.loadVideos();
				},
				fail: () => uni.showToast({ title: '上传失败', icon: 'none' })
			});
		},
		async delVideo(id) {
			try {
				await request('/video/' + id, 'DELETE');
				this.loadVideos();
			} catch (e) {}
		}
	}
};
</script>

<style>
.page { padding: 20rpx; }
.header {
	background: linear-gradient(135deg, #4f8cff 0%, #22d3ee 100%);
	border-radius: 20rpx;
	padding: 40rpx 30rpx;
	margin-bottom: 20rpx;
}
.header-title { font-size: 40rpx; font-weight: bold; color: #fff; letter-spacing: 2rpx; }
.card {
	background: #fff;
	border-radius: 20rpx;
	padding: 24rpx;
	margin-bottom: 20rpx;
	box-shadow: 0 6rpx 24rpx rgba(31, 41, 55, 0.06);
}
.card-title { font-size: 30rpx; font-weight: bold; margin-bottom: 18rpx; }
.input {
	background: #f5f7fa;
	border: none;
	border-radius: 12rpx;
	padding: 20rpx 24rpx;
	margin-bottom: 18rpx;
	font-size: 28rpx;
}
.btn-row { display: flex; gap: 16rpx; }
.btn {
	background: linear-gradient(135deg, #4f8cff 0%, #22d3ee 100%);
	color: #fff;
	border-radius: 12rpx;
	font-size: 28rpx;
	flex: 1;
}
.btn-ghost { background: #eef4ff; color: #4f8cff; border-radius: 12rpx; font-size: 28rpx; flex: 1; }
.btn-del { background: #fee2e2; color: #ef4444; border-radius: 10rpx; font-size: 22rpx; margin: 0; }
.video-card { margin-bottom: 26rpx; }
.video { width: 100%; height: 400rpx; background: #000; border-radius: 16rpx; }
.video-info { display: flex; justify-content: space-between; align-items: center; margin-top: 12rpx; }
.video-title { font-size: 28rpx; font-weight: 500; }
.empty { color: #999; text-align: center; padding: 40rpx 0; font-size: 26rpx; }
</style>
