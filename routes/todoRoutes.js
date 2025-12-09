import express from 'express';
import mongoose from 'mongoose';
import Todo from '../models/Todo.js';

const router = express.Router();

// 할일 생성
router.post('/', async (req, res) => {
  try {
    const { title, description, priority, dueDate } = req.body;

    // 제목 필수 검증
    if (!title || title.trim() === '') {
      return res.status(400).json({
        success: false,
        message: '할일 제목은 필수입니다.',
      });
    }

    // 우선순위 검증
    if (priority && !['low', 'medium', 'high'].includes(priority)) {
      return res.status(400).json({
        success: false,
        message: '우선순위는 low, medium, high 중 하나여야 합니다.',
      });
    }

    // 할일 생성
    const todo = new Todo({
      title: title.trim(),
      description: description ? description.trim() : '',
      priority: priority || 'medium',
      dueDate: dueDate ? new Date(dueDate) : null,
    });

    const savedTodo = await todo.save();

    res.status(201).json({
      success: true,
      message: '할일이 성공적으로 생성되었습니다.',
      data: savedTodo,
    });
  } catch (error) {
    console.error('할일 생성 오류:', error);
    res.status(500).json({
      success: false,
      message: '할일 생성 중 오류가 발생했습니다.',
      error: error.message,
    });
  }
});

// 모든 할일 목록 조회
router.get('/', async (req, res) => {
  try {
    const { completed, priority, sortBy = 'createdAt', sortOrder = 'desc' } = req.query;

    // 필터 객체 생성
    const filter = {};
    if (completed !== undefined) {
      filter.completed = completed === 'true';
    }
    if (priority) {
      filter.priority = priority;
    }

    // 정렬 옵션
    const sortOptions = {};
    const validSortFields = ['createdAt', 'updatedAt', 'dueDate', 'priority', 'title'];
    const sortField = validSortFields.includes(sortBy) ? sortBy : 'createdAt';
    const order = sortOrder === 'asc' ? 1 : -1;
    sortOptions[sortField] = order;

    // 할일 목록 조회
    const todos = await Todo.find(filter).sort(sortOptions);

    res.status(200).json({
      success: true,
      message: '할일 목록을 성공적으로 조회했습니다.',
      count: todos.length,
      data: todos,
    });
  } catch (error) {
    console.error('할일 목록 조회 오류:', error);
    res.status(500).json({
      success: false,
      message: '할일 목록 조회 중 오류가 발생했습니다.',
      error: error.message,
    });
  }
});

// 특정 할일 조회
router.get('/:id', async (req, res) => {
  try {
    const { id } = req.params;

    // MongoDB ObjectId 형식 검증
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: '유효하지 않은 할일 ID입니다.',
      });
    }

    const todo = await Todo.findById(id);

    if (!todo) {
      return res.status(404).json({
        success: false,
        message: '할일을 찾을 수 없습니다.',
      });
    }

    res.status(200).json({
      success: true,
      message: '할일을 성공적으로 조회했습니다.',
      data: todo,
    });
  } catch (error) {
    console.error('할일 조회 오류:', error);
    res.status(500).json({
      success: false,
      message: '할일 조회 중 오류가 발생했습니다.',
      error: error.message,
    });
  }
});

// 할일 수정/업데이트 (PUT)
router.put('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const { title, description, completed, priority, dueDate } = req.body;

    console.log(`[PUT] 할일 수정 요청 - ID: ${id}, Body:`, req.body);

    // MongoDB ObjectId 형식 검증
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: '유효하지 않은 할일 ID입니다.',
      });
    }

    // 업데이트할 필드 객체 생성
    const updateFields = {};
    if (title !== undefined) {
      if (!title || title.trim() === '') {
        return res.status(400).json({
          success: false,
          message: '할일 제목은 필수입니다.',
        });
      }
      updateFields.title = title.trim();
    }
    if (description !== undefined) {
      updateFields.description = description ? description.trim() : '';
    }
    if (completed !== undefined) {
      // boolean 값 처리 개선
      updateFields.completed = completed === true || completed === 'true' || completed === true;
    }
    if (priority !== undefined) {
      if (!['low', 'medium', 'high'].includes(priority)) {
        return res.status(400).json({
          success: false,
          message: '우선순위는 low, medium, high 중 하나여야 합니다.',
        });
      }
      updateFields.priority = priority;
    }
    if (dueDate !== undefined) {
      updateFields.dueDate = dueDate ? new Date(dueDate) : null;
    }

    // 할일 업데이트
    const todo = await Todo.findByIdAndUpdate(
      id,
      { $set: updateFields },
      { new: true, runValidators: true }
    );

    if (!todo) {
      return res.status(404).json({
        success: false,
        message: '할일을 찾을 수 없습니다.',
      });
    }

    res.status(200).json({
      success: true,
      message: '할일이 성공적으로 수정되었습니다.',
      data: todo,
    });
  } catch (error) {
    console.error('할일 수정 오류:', error);
    res.status(500).json({
      success: false,
      message: '할일 수정 중 오류가 발생했습니다.',
      error: error.message,
    });
  }
});

// 할일 수정/업데이트 (PATCH) - PUT과 동일한 로직
router.patch('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const { title, description, completed, priority, dueDate } = req.body;

    console.log(`[PATCH] 할일 수정 요청 - ID: ${id}, Body:`, req.body);

    // MongoDB ObjectId 형식 검증
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: '유효하지 않은 할일 ID입니다.',
      });
    }

    // 업데이트할 필드 객체 생성
    const updateFields = {};
    if (title !== undefined) {
      if (!title || title.trim() === '') {
        return res.status(400).json({
          success: false,
          message: '할일 제목은 필수입니다.',
        });
      }
      updateFields.title = title.trim();
    }
    if (description !== undefined) {
      updateFields.description = description ? description.trim() : '';
    }
    if (completed !== undefined) {
      // boolean 값 처리 개선
      updateFields.completed = completed === true || completed === 'true' || completed === true;
    }
    if (priority !== undefined) {
      if (!['low', 'medium', 'high'].includes(priority)) {
        return res.status(400).json({
          success: false,
          message: '우선순위는 low, medium, high 중 하나여야 합니다.',
        });
      }
      updateFields.priority = priority;
    }
    if (dueDate !== undefined) {
      updateFields.dueDate = dueDate ? new Date(dueDate) : null;
    }

    // 할일 업데이트
    const todo = await Todo.findByIdAndUpdate(
      id,
      { $set: updateFields },
      { new: true, runValidators: true }
    );

    if (!todo) {
      return res.status(404).json({
        success: false,
        message: '할일을 찾을 수 없습니다.',
      });
    }

    res.status(200).json({
      success: true,
      message: '할일이 성공적으로 수정되었습니다.',
      data: todo,
    });
  } catch (error) {
    console.error('할일 수정 오류:', error);
    res.status(500).json({
      success: false,
      message: '할일 수정 중 오류가 발생했습니다.',
      error: error.message,
    });
  }
});

// 할일 완료 상태 토글 (간편한 방법)
router.patch('/:id/toggle', async (req, res) => {
  try {
    const { id } = req.params;

    // MongoDB ObjectId 형식 검증
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: '유효하지 않은 할일 ID입니다.',
      });
    }

    const todo = await Todo.findById(id);

    if (!todo) {
      return res.status(404).json({
        success: false,
        message: '할일을 찾을 수 없습니다.',
      });
    }

    // 완료 상태 토글
    todo.completed = !todo.completed;
    const updatedTodo = await todo.save();

    res.status(200).json({
      success: true,
      message: `할일이 ${updatedTodo.completed ? '완료' : '미완료'} 상태로 변경되었습니다.`,
      data: updatedTodo,
    });
  } catch (error) {
    console.error('할일 완료 상태 변경 오류:', error);
    res.status(500).json({
      success: false,
      message: '할일 완료 상태 변경 중 오류가 발생했습니다.',
      error: error.message,
    });
  }
});

// 할일 삭제
router.delete('/:id', async (req, res) => {
  try {
    const { id } = req.params;

    // MongoDB ObjectId 형식 검증
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: '유효하지 않은 할일 ID입니다.',
      });
    }

    const todo = await Todo.findByIdAndDelete(id);

    if (!todo) {
      return res.status(404).json({
        success: false,
        message: '할일을 찾을 수 없습니다.',
      });
    }

    res.status(200).json({
      success: true,
      message: '할일이 성공적으로 삭제되었습니다.',
      data: todo,
    });
  } catch (error) {
    console.error('할일 삭제 오류:', error);
    res.status(500).json({
      success: false,
      message: '할일 삭제 중 오류가 발생했습니다.',
      error: error.message,
    });
  }
});

export default router;

