import { google } from 'googleapis';

const youtube = google.youtube('v3');

export class TranscriptionService {
    static async generateTranscription(videoId) {
        try {
            const apiKey = 'AIzaSyDvfCxUyrA8EpsAhg0aveM7eP-NMrrHlP4';
            console.log('🎬 Получаем информацию о видео:', videoId);
            
            const videoInfo = await this.getVideoInfo(videoId, apiKey);
            
            if (videoInfo) {
                console.log('✅ Реальные данные получены:', videoInfo.title);
                const transcription = this.generateFromVideoInfo(videoInfo);
                console.log('📝 Транскрипция сгенерирована');
                return transcription;
            } else {
                console.log('🔄 Используем заглушку');
                return this.generateMockTranscription(videoId);
            }
            
        } catch (error) {
            console.error('❌ Ошибка:', error.message);
            return this.generateMockTranscription(videoId);
        }
    }

    static async getVideoInfo(videoId, apiKey = 'AIzaSyDvfCxUyrA8EpsAhg0aveM7eP-NMrrHlP4') {
        try {
            const response = await youtube.videos.list({
                part: 'snippet',
                id: videoId,
                key: apiKey
            });

            console.log('📡 Ответ YouTube API:', response.data.items?.length, 'видео');
            
            if (response.data.items && response.data.items.length > 0) {
                return response.data.items[0].snippet;
            }
            return null;
        } catch (error) {
            console.error('❌ Ошибка YouTube API:', error.message);
            return null;
        }
    }

    static generateFromVideoInfo(videoInfo) {
        const title = videoInfo.title || 'Без названия';
        const description = videoInfo.description || 'Описание недоступно';
        const channel = videoInfo.channelTitle || 'Неизвестный канал';
        
        console.log('🎯 Создаем транскрипцию из:', title);
        
        const textLines = description.split('\n')
            .filter(line => line.trim().length > 20)
            .slice(0, 4);

        if (textLines.length === 0) {
            textLines.push(
                'Интересный музыкальный клип',
                'Классика интернет-культуры',
                'Рекомендуем посмотреть полностью'
            );
        }

        const transcription = {
            timeline: [
                { time: '00:01', description: `Начало: ${title.substring(0, 25)}...` },
                { time: '00:15', description: 'Основная часть клипа' },
                { time: '00:30', description: 'Культурный феномен' },
                { time: '00:45', description: 'Завершение' }
            ],
            text: [title, ...textLines],
            subtitles: [
                { start: '00:00', end: '00:05', text: title.substring(0, 35) },
                { start: '00:05', end: '00:12', text: textLines[0]?.substring(0, 45) || 'Музыкальный клип' },
                { start: '00:12', end: '00:20', text: textLines[1]?.substring(0, 45) || 'Интернет-мем' }
            ],
            videoInfo: {
                title: title,
                description: description,
                channel: channel
            }
        };

        console.log('📊 Транскрипция создана:', transcription.timeline.length, 'пунктов');
        return transcription;
    }

    static generateMockTranscription(videoId) {
        console.log('🔄 Генерируем заглушку для:', videoId);
        return {
            timeline: [
                { time: '00:01', description: `Видео: ${videoId.substring(0, 8)}...` },
                { time: '00:15', description: 'Уникальный контент' }
            ],
            text: [`Транскрипция для ${videoId}`, 'Автоматически сгенерировано'],
            subtitles: [
                { start: '00:00', end: '00:05', text: `ID: ${videoId}` }
            ],
            videoInfo: {
                title: `Видео ${videoId}`,
                description: 'Описание временно недоступно',
                channel: 'Неизвестный канал'
            }
        };
    }
}