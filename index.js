import express from 'express';
import mongoose from 'mongoose';
import cors from 'cors';
import dotenv from 'dotenv';
import todoRoutes from './routes/todoRoutes.js';

// 환경변수 로드
dotenv.config();

const PORT = process.env.PORT || 5001;
// MongoDB URI에 데이터베이스 이름이 없으면 기본값 'todo' 추가
const getMongoURI = () => {
  const uri = process.env.MONGO_URI || process.env.MONGODB_URI;
  if (!uri) return 'mongodb://127.0.0.1:27017/todo';
  // URI에 데이터베이스 이름이 없으면 추가
  if (uri.endsWith('/') || !uri.match(/\/[^\/]+$/)) {
    return uri.endsWith('/') ? `${uri}todo` : `${uri}/todo`;
  }
  return uri;
};
const MONGODB_URI = getMongoURI();

const app = express();

// CORS 미들웨어
app.use(cors({
  origin: process.env.CORS_ORIGIN || '*', // 모든 origin 허용 (프로덕션에서는 특정 origin 지정 권장)
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization'],
}));

// JSON 파싱 미들웨어
app.use(express.json());

// 기본 라우트
app.get('/', (req, res) => {
  res.json({ status: 'ok', message: '서버가 정상 동작 중입니다.' });
});

// 할일 라우터
app.use('/api/todos', todoRoutes);

async function bootstrap() {
  try {
    await mongoose.connect(MONGODB_URI);
    console.log('몽고디비 연결 성공');

    const server = app.listen(PORT, () => {
      console.log(`서버 실행 중: http://localhost:${PORT}`);
    });

    const shutdown = async () => {
      console.log('\n서버 종료 중...');
      server.close(async () => {
        await mongoose.connection.close();
        console.log('MongoDB 연결 및 서버가 종료되었습니다.');
        process.exit(0);
      });
    };

    process.on('SIGINT', shutdown);
    process.on('SIGTERM', shutdown);
  } catch (error) {
    console.error('MongoDB 연결 실패:', error);
    process.exit(1);
  }
}

bootstrap();
