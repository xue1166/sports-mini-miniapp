<template>
	<view class="page">
		<view class="header">
			<text class="header-title">📋 {{ className }}班</text>
		</view>

		<!-- 添加学生 -->
		<view class="card">
			<view class="card-title">➕ 添加学生</view>
			<input class="input" :value="sName" data-field="sName" @input="onInput" placeholder="姓名" />
			<input class="input" :value="sAge" data-field="sAge" @input="onInput" type="number" placeholder="年龄" />
			<input class="input" :value="sPhone" data-field="sPhone" @input="onInput" placeholder="家长手机号" />
			<input class="input" :value="sParentId" data-field="sParentId" @input="onInput" type="number" placeholder="家长ID" />
			<input class="input" :value="sLevel" data-field="sLevel" @input="onInput" placeholder="水平" />
			<input class="input" :value="sHours" data-field="sHours" @input="onInput" type="number" placeholder="课时数(如 10)" />
			<button class="btn" @tap="saveStudent">添加学生</button>
		</view>

		<!-- 学生列表 -->
		<view class="card">
			<view class="card-title">👥 学生列表</view>
			<view v-for="s in students" :key="s.id" class="stu-item">
				<view class="stu-left">
					<text class="stu-name">{{ s.name }}</text>
					<text class="gray">剩余 {{ s.classHours || 0 }} 课时</text>
				</view>
				<view class="btn-row">
					<button class="btn-green" @tap="attendance(s.id)">出勤</button>
					<button class="btn-red" @tap="absence(s.id)">缺勤</button>
					<button class="btn-blue" @tap="showAtt(s)">考勤</button>
				</view>
			</view>
			<view v-if="students.length === 0" class="empty">暂无学生</view>
		</view>

		<!-- 单个学生考勤 -->
		<view class="card" v-if="attName">
			<view class="card-title">📊 考勤记录 - {{ attName }}</view>
			<view v-for="a in attList" :key="a.id" class="att-row">
				<text class="gray">{{ (a.createTime || '').replace('T', ' ') }}</text>
				<text :class="a.type === 'present' ? 'tag-green' : 'tag-red'">{{ a.type === 'present' ? '出勤' : '缺勤' }}</text>
			</view>
			<view v-if="attList.length === 0" class="empty">暂无记录</view>
		</view>
	</view>
</template>

<script>
import request from '../../utils/request.js';

export default {
	data() {
		return {
			classId: '',
			className: '',
			sName: '',
			sAge: '',
			sPhone: '',
			sParentId: '',
			sLevel: '',
			sHours: '',
			students: [],
			attName: '',
			attList: []
		};
	},
	onLoad(options) {
		this.classId = options.classId;
		this.className = decodeURIComponent(options.className || '');
		this.loadStudents();
	},
	methods: {
		onInput(e) {
			this[e.currentTarget.dataset.field] = e.detail.value;
		},
		async loadStudents() {
			try { this.students = await request('/student/class/' + this.classId) || []; } catch (e) {}
		},
		async saveStudent() {
			if (!this.sName) { uni.showToast({ title: '请填姓名', icon: 'none' }); return; }
			const body = {
				name: this.sName,
				age: this.sAge || null,
				parentPhone: this.sPhone,
				parentId: this.sParentId || null,
				level: this.sLevel,
				classHours: this.sHours || null,
				classId: this.classId
			};
			try {
				await request('/student/create', 'POST', body);
				uni.showToast({ title: '添加成功', icon: 'none' });
				this.sName = ''; this.sAge = ''; this.sPhone = ''; this.sParentId = ''; this.sLevel = ''; this.sHours = '';
				this.loadStudents();
			} catch (e) {}
		},
		async attendance(id) {
			try {
				await request('/student/attendance/' + id, 'POST');
				this.loadStudents();
			} catch (e) {}
		},
		async absence(id) {
			try {
				await request('/student/absence/' + id, 'POST');
				this.loadStudents();
			} catch (e) {}
		},
		async showAtt(s) {
			this.attName = s.name;
			try { this.attList = await request('/attendance/student/' + s.id) || []; } catch (e) { this.attList = []; }
		}
	}
};
</script>

<style>
.page { padding: 20rpx; }
.header {
	background: linear-gradient(135deg, #4f8cff 0%, #22d3ee 100%);
	border-radius: 20rpx;
	padding: 36rpx 30rpx;
	margin-bottom: 20rpx;
}
.header-title { font-size: 36rpx; font-weight: bold; color: #fff; }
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
.stu-item {
	display: flex;
	justify-content: space-between;
	align-items: center;
	padding: 20rpx 0;
	border-bottom: 1rpx solid #f0f0f0;
}
.stu-left { flex: 1; }
.stu-name { font-size: 30rpx; font-weight: 500; display: block; }
.gray { color: #999; font-size: 24rpx; margin-top: 4rpx; }
.btn-row { display: flex; gap: 10rpx; }
.btn-green { background: #22c55e; color: #fff; font-size: 22rpx; border-radius: 10rpx; margin: 0; }
.btn-red { background: #ef4444; color: #fff; font-size: 22rpx; border-radius: 10rpx; margin: 0; }
.btn-blue { background: #4f8cff; color: #fff; font-size: 22rpx; border-radius: 10rpx; margin: 0; }
.att-row { display: flex; justify-content: space-between; padding: 14rpx 0; font-size: 26rpx; border-bottom: 1rpx solid #f7f7f7; }
.tag-green { color: #22c55e; font-weight: 500; }
.tag-red { color: #ef4444; font-weight: 500; }
.empty { color: #999; text-align: center; padding: 30rpx 0; font-size: 26rpx; }
</style>
