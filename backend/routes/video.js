import express from 'express';
import { YouTubeDownloader } from '../services/downloader.js';
import { YouTubeAPI } from '../services/youtube-api.js';
import { N8NService } from '../services/n8n-service.js';

const router = express.Router();

// ВАШ YouTube API ключ
const YOUTUBE_API_KEY = 'AIzaSyDvfCxUyrA8EpsAhg0aveM7eP-NMrrHlP4';

const youtubeAPI = new YouTubeAPI(YOUTUBE_API_KEY);
const n8nService = new N8NService();

// Основной маршрут обработки видео
router.post('/process', async (req, res) => {
    try {
        const { videoUrl, videoId } = req.body;
        console.log('🔄 Обработка видео:', videoId);
        
        if (!videoId || videoId.length !== 11) {
            return res.status(400).json({
                success: false,
                error: 'Неверный ID видео'
            });
        }

        // Получаем реальную информацию с YouTube API
        console.log('📡 Запрос к YouTube API...');
        const videoInfo = await youtubeAPI.getVideoInfo(videoId);
        console.log('✅ Получена информация:', videoInfo.title);

        // Скачиваем видео и аудио
        console.log('📥 Скачивание медиа...');
        const downloadResult = await YouTubeDownloader.downloadVideo(videoId);
        
        if (downloadResult.success) {
            // Получаем транскрипцию
            console.log('🎤 Получение транскрипции...');
            const transcript = await youtubeAPI.getVideoTranscript(videoId);
            
            // Собираем полные данные
            const videoData = {
                videoId: videoId,
                videoInfo: videoInfo,
                transcript: transcript,
                download: downloadResult
            };

            console.log('🎉 Обработка завершена!');
            res.json({
                success: true,
                data: videoData,
                status: 'completed',
                message: 'Видео и аудио сохранены, транскрипция готова'
            });
        } else {
            res.status(500).json({
                success: false,
                error: downloadResult.error
            });
        }

    } catch (error) {
        console.error('💥 Ошибка:', error);
        res.status(500).json({
            success: false,
            error: error.message
        });
    }
});

// Маршрут для отправки в n8n
router.post('/n8n/send', async (req, res) => {
    try {
        const { videoData } = req.body;
        
        if (!videoData) {
            return res.status(400).json({
                success: false,
                error: 'Отсутствуют данные видео'
            });
        }

        console.log('📡 Отправка в n8n...');
        const n8nResult = await n8nService.sendToN8N(videoData);
        
        res.json(n8nResult);

    } catch (error) {
        console.error('❌ Ошибка отправки в n8n:', error);
        res.status(500).json({
            success: false,
            error: error.message
        });
    }
});

// Маршрут для AI анализа
router.post('/ai/analyze', async (req, res) => {
    try {
        const { videoData } = req.body;
        
        if (!videoData) {
            return res.status(400).json({
                success: false,
                error: 'Отсутствуют данные видео'
            });
        }

        console.log('🤖 Запуск AI анализа...');
        const aiResult = await n8nService.triggerAIAnalysis(videoData);
        
        res.json(aiResult);

    } catch (error) {
        console.error('❌ Ошибка AI анализа:', error);
        res.status(500).json({
            success: false,
            error: error.message
        });
    }
});

// Маршрут для экспорта
router.post('/export', async (req, res) => {
    try {
        const { videoData, format = 'json' } = req.body;
        
        if (!videoData) {
            return res.status(400).json({
                success: false,
                error: 'Отсутствуют данные видео'
            });
        }

        console.log('💾 Экспорт данных в формате:', format);
        const exportResult = await n8nService.exportContent(videoData, format);
        
        if (exportResult.success) {
            // Устанавливаем заголовки для скачивания файла
            res.setHeader('Content-Type', exportResult.mimeType);
            res.setHeader('Content-Disposition', `attachment; filename="${exportResult.filename}"`);
            res.send(exportResult.data);
        } else {
            res.status(500).json(exportResult);
        }

    } catch (error) {
        console.error('❌ Ошибка экспорта:', error);
        res.status(500).json({
            success: false,
            error: error.message
        });
    }
});

// Получение информации о видео (для предпросмотра)
router.get('/info/:videoId', async (req, res) => {
    try {
        const { videoId } = req.params;
        const videoInfo = await youtubeAPI.getVideoInfo(videoId);
        
        res.json({
            success: true,
            data: videoInfo
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            error: error.message
        });
    }
});

// Тестовый маршрут для проверки n8n
router.get('/test-n8n', async (req, res) => {
    try {
        const testData = {
            videoId: 'test123',
            videoInfo: {
                title: 'Тестовое видео',
                channelTitle: 'Тестовый канал',
                description: 'Это тестовые данные для проверки n8n интеграции',
                publishedAt: new Date().toISOString()
            },
            transcript: {
                fullText: 'Тестовая транскрипция',
                timeline: [{time: '00:01', text: 'Тестовый таймлайн'}],
                subtitles: [{start: '00:00', end: '00:05', text: 'Тестовые субтитры'}]
            },
            download: {
                videoPath: '/test/video.mp4',
                audioPath: '/test/audio.mp3'
            }
        };

        const result = await n8nService.sendToN8N(testData);
        res.json(result);

    } catch (error) {
        res.status(500).json({
            success: false,
            error: error.message
        });
    }
});

export default router;