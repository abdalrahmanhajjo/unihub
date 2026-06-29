import 'dotenv/config';
import app from './app';
import connectDB from './config/db';

const PORT = process.env.PORT || 5000;

// Connect to MongoDB first, then start the HTTP server.
const start = async (): Promise<void> => {
  try {
    await connectDB();
    app.listen(PORT, () => {
      console.log(
        `UniHub API running in ${process.env.NODE_ENV || 'development'} mode on port ${PORT}`
      );
      console.log(`Docs:   http://localhost:${PORT}/api/docs`);
      console.log(`Health: http://localhost:${PORT}/api/health`);
    });
  } catch (err) {
    console.error('Failed to start server:', (err as Error).message);
    process.exit(1);
  }
};

void start();

// Safety net: log and exit on any unhandled promise rejection.
process.on('unhandledRejection', (err: unknown) => {
  console.error('Unhandled Rejection:', (err as Error).message);
  process.exit(1);
});
