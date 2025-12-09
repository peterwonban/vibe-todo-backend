import mongoose from 'mongoose';

const todoSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, '할일 제목은 필수입니다.'],
      trim: true,
      maxlength: [200, '제목은 200자 이하여야 합니다.'],
    },
    description: {
      type: String,
      trim: true,
      maxlength: [1000, '설명은 1000자 이하여야 합니다.'],
      default: '',
    },
    completed: {
      type: Boolean,
      default: false,
    },
    priority: {
      type: String,
      enum: ['low', 'medium', 'high'],
      default: 'medium',
    },
    dueDate: {
      type: Date,
      default: null,
    },
    createdAt: {
      type: Date,
      default: Date.now,
    },
    updatedAt: {
      type: Date,
      default: Date.now,
    },
  },
  {
    timestamps: true, // createdAt, updatedAt 자동 관리
  }
);

// 인덱스 추가 (검색 성능 향상)
todoSchema.index({ completed: 1, createdAt: -1 });
todoSchema.index({ dueDate: 1 });

const Todo = mongoose.model('Todo', todoSchema);

export default Todo;

