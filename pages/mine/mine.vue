<template>
	<view class="page">
		<view class="header">
			<view class="avatar">👤</view>
			<view class="user">
				<text class="name">{{ me.name || me.username }}</text>
				<text class="role">{{ isTeacher ? '老师' : '家长' }}</text>
			</view>
			<button class="logout" @tap="logout">退出</button>
		</view>

		<!-- 老师:班级管理 -->
		<view v-if="isTeacher">
			<view class="card">
				<view class="card-title">➕ 新建班级</view>
				<input class="input" :value="cName" data-field="cName" @input="onInput" placeholder="课程名(如 篮球)" />
				<input class="input" :value="cLoc" data-field="cLoc" @input="onInput" placeholder="地点" />
				<input class="input" :value="cTime" data-field="cTime" @input="onInput" placeholder="时间(可空)" />
				<input class="input" :value="cLead" data-field="cLead" @input="onInput" type="number" placeholder="提前提醒分钟" />
				<button class="btn" @tap="saveClass">创建班级</button>
			</view>
			<view class="card">
				<view class="card-title">📚 我的班级</view>
				<view v-for="c in classes" :key="c.id" class="class-item" @tap="goStudents(c)">
					<view>
						<text class="class-name">{{ c.className }}</text>
						<text class="gray">{{ c.location || '未设置地点' }}</text>
					</view>
					<text class="arrow">›</text>
				</view>
				<view v-if="classes.length === 0" class="empty">还没有班级,先创建一个吧</view>
			</view>
		</view>

		<!-- 家长:课表 + 考勤 -->
		<view v-if="!isTeacher">
			<view class="card">
				<view class="card-title">📅 我的孩子课表</view>
				<view v-for="c in schedule" :key="c.id" class="class-item">
					<view>
						<text class="class-name">{{ c.className }}</text>
						<text class="gray">{{ (c.classTime || '').replace('T', ' ') }}</text>
					</view>
				</view>
				<view v-if="schedule.length === 0" class="empty">暂无课表</view>
			</view>
			<view class="card">
				<view class="card-title">✅ 我的孩子考勤</view>
				<view v-for="kid in kids" :key="kid.id" class="kid-block">
					<view class="kid-row">
						<text class="class-name">{{ kid.name }}</text>
						<button class="btn-sm" @tap="toggleAtt(kid)">查看考勤</button>
					</view>
					<view v-if="kid.show" class="att-area">
						<view v-for="a in kid.att" :key="a.id" class="att-row">
							<text class="gray">{{ (a.createTime || '').replace('T', ' ') }}</text>
							<text :class="a.type === 'present' ? 'tag-green' : 'tag-red'">{{ a.type === 'present' ? '出勤' : '缺勤' }}</text>
						</view>
						<view v-if="!kid.att || kid.att.length === 0" class="empty">暂无记录</view>
					</view>
				</view>
				<view v-if="kids.length === 0" class="empty">还没有孩子被添加</view>
			</view>
		</view>
	</view>
</template>

<script>
import request from '../../utils/request.js';

export default {
	data() {
		return {
			me: {},
			isTeacher: false,
			cName: '',
			cLoc: '',
			cTime: '',
			cLead: '',
			classes: [],
			schedule: [],
			kids: []
		};
	},
	onShow() {
		this.me = uni.getStorageSync('user') || {};
		this.isTeacher = this.me.role === 'teacher';
		if (this.isTeacher) {
			this.loadClasses();
		} else {
			this.loadSchedule();
			this.loadKids();
		}
	},
	methods: {
		onInput(e) {
			this[e.currentTarget.dataset.field] = e.detail.value;
		},
		async saveClass() {
			if (!this.cName) { uni.showToast({ title: '请填课程名', icon: 'none' }); return; }
			try {
				await request('/class/create', 'POST', {
					className: this.cName,
					location: this.cLoc,
					classTime: this.cTime || null,
					leadMinutes: this.cLead || null
				});
				uni.showToast({ title: '创建成功', icon: 'none' });
				this.cName = ''; this.cLoc = ''; this.cTime = ''; this.cLead = '';
				this.loadClasses();
			} catch (e) {}
		},
		async loadClasses() {
			try { this.classes = await request('/class/get') || []; } catch (e) {}
		},
		goStudents(c) {
			uni.navigateTo({ url: '/pages/class-students/class-students?classId=' + c.id + '&className=' + encodeURIComponent(c.className || '') });
		},
		async loadSchedule() {
			try { this.schedule = await request('/parent/' + this.me.id + '/schedule') || []; } catch (e) {}
		},
		async loadKids() {
			try { this.kids = await request('/student/parent/' + this.me.id) || []; } catch (e) {}
		},
		async toggleAtt(kid) {
			if (kid.show) { kid.show = false; return; }
			try { kid.att = await request('/attendance/student/' + kid.id) || []; } catch (e) { kid.att = []; }
			kid.show = true;
		},
		logout() {
			uni.removeStorageSync('token');
			uni.removeStorageSync('user');
			uni.reLaunch({ url: '/pages/login/login' });
		}
	}
};
</script>

<style>
.page { padding: 20rpx; }
.header {
	display: flex;
	align-items: center;
	background: linear-gradient(135deg, #4f8cff 0%, #22d3ee 100%);
	border-radius: 20rpx;
	padding: 30rpx;
	margin-bottom: 20rpx;
}
.avatar {
	width: 90rpx;
	height: 90rpx;
	background: rgba(255, 255, 255, 0.3);
	border-radius: 50%;
	display: flex;
	align-items: center;
	justify-content: center;
	font-size: 46rpx;
	margin-right: 20rpx;
}
.user { flex: 1; }
.name { font-size: 34rpx; font-weight: bold; color: #fff; display: block; }
.role { font-size: 24rpx; color: rgba(255, 255, 255, 0.85); }
.logout { background: rgba(255, 255, 255, 0.25); color: #fff; font-size: 24rpx; border-radius: 10rpx; margin: 0; }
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
	margin-bottom: 16rpx;
	font-size: 28rpx;
}
.btn {
	background: linear-gradient(135deg, #4f8cff 0%, #22d3ee 100%);
	color: #fff;
	border-radius: 12rpx;
	font-size: 28rpx;
	margin-top: 8rpx;
}
.btn-sm { background: #eef4ff; color: #4f8cff; font-size: 24rpx; border-radius: 10rpx; margin: 0; }
.class-item {
	display: flex;
	justify-content: space-between;
	align-items: center;
	padding: 20rpx 0;
	border-bottom: 1rpx solid #f0f0f0;
}
.class-name { font-size: 30rpx; font-weight: 500; display: block; }
.gray { color: #999; font-size: 24rpx; margin-top: 4rpx; }
.arrow { font-size: 40rpx; color: #ccc; }
.kid-block { border-bottom: 1rpx solid #f0f0f0; padding: 16rpx 0; }
.kid-row { display: flex; justify-content: space-between; align-items: center; }
.att-area { background: #fafbfc; border-radius: 12rpx; padding: 12rpx 20rpx; margin-top: 12rpx; }
.att-row { display: flex; justify-content: space-between; padding: 10rpx 0; font-size: 26rpx; }
.tag-green { color: #22c55e; font-weight: 500; }
.tag-red { color: #ef4444; font-weight: 500; }
.empty { color: #999; text-align: center; padding: 30rpx 0; font-size: 26rpx; }
</style>
