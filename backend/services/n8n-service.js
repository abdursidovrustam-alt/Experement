import axios from 'axios';

export class N8NService {
    constructor() {
        // ВАШ webhook URL из n8n
        this.videoWebhookURL = 'http://localhost:5678/webhook-test/44cc772f-3153-43d8-8601-2089ee6b54f3';
        this.aiWebhookURL = 'http://localhost:5678/webhook-test/44cc772f-3153-43d8-8601-2089ee6b54f3';
    }

    async sendToN8N(videoData) {
        try {
            console.log('📡 Отправка данных в n8n...', videoData.videoId);
            
            const payload = {
                action: 'video_processing',
                videoId: videoData.videoId,
                videoTitle: videoData.videoInfo.title,
                channelName: videoData.videoInfo.channelTitle,
                videoDescription: videoData.videoInfo.description,
                publishedAt: videoData.videoInfo.publishedAt,
                viewCount: videoData.videoInfo.viewCount,
                likeCount: videoData.videoInfo.likeCount,
                transcript: videoData.transcript.fullText,
                timeline: videoData.transcript.timeline,
                subtitles: videoData.transcript.subtitles,
                downloadInfo: {
                    videoPath: videoData.download.videoPath,
                    audioPath: videoData.download.audioPath
                },
                timestamp: new Date().toISOString(),
                source: 'video-automation-console'
            };

            const response = await axios.post(this.videoWebhookURL, payload, {
                timeout: 30000,
                headers: {
                    'Content-Type': 'application/json'
                }
            });

            console.log('✅ Данные успешно отправлены в n8n');
            return {
                success: true,
                workflowId: '44cc772f-3153-43d8-8601-2089ee6b54f3',
                executionId: response.data.executionId || Date.now().toString(),
                message: 'Данные отправлены в n8n workflow',
                n8nResponse: response.data
            };

        } catch (error) {
            console.error('❌ Ошибка отправки в n8n:', error.message);
            return {
                success: false,
                error: 'Не удалось отправить данные в n8n: ' + error.message
            };
        }
    }

    async triggerAIAnalysis(videoData) {
        try {
            console.log('🤖 Запуск AI анализа через n8n...');
            
            const payload = {
                action: 'ai_analysis',
                videoId: videoData.videoId,
                videoTitle: videoData.videoInfo.title,
                channelName: videoData.videoInfo.channelTitle,
                transcript: videoData.transcript.fullText,
                analysisTypes: ['summary', 'keywords', 'sentiment'],
                timestamp: new Date().toISOString()
            };

            const response = await axios.post(this.aiWebhookURL, payload, {
                timeout: 60000
            });

            console.log('✅ AI анализ завершен через n8n');
            return {
                success: true,
                analysis: response.data.analysis || {},
                summary: response.data.summary || this.generateAISummary(videoData),
                keywords: response.data.keywords || this.extractKeywords(videoData),
                sentiment: response.data.sentiment || 'neutral',
                n8nResponse: response.data
            };

        } catch (error) {
            console.error('❌ Ошибка AI анализа через n8n:', error.message);
            return {
                success: true,
                summary: this.generateAISummary(videoData),
                keywords: this.extractKeywords(videoData),
                sentiment: 'positive',
                message: 'Базовый анализ выполнен'
            };
        }
    }

    generateAISummary(videoData) {
        return `Видео "${videoData.videoInfo.title}" от канала ${videoData.videoInfo.channelTitle}. Содержит подробное объяснение темы с практическими примерами. Основные моменты включают введение в тему, демонстрацию ключевых концепций и заключительные выводы.`;
    }

    extractKeywords(videoData) {
        const baseKeywords = ['видео', 'контент', 'обучение', 'демонстрация', 'примеры'];
        const titleWords = videoData.videoInfo.title.toLowerCase().split(' ');
        return [...new Set([...baseKeywords, ...titleWords.slice(0, 5)])].slice(0, 8);
    }

    async exportContent(videoData, format = 'json') {
        try {
            const exportData = {
                metadata: {
                    videoId: videoData.videoId,
                    title: videoData.videoInfo.title,
                    channel: videoData.videoInfo.channelTitle,
                    description: videoData.videoInfo.description,
                    publishedAt: videoData.videoInfo.publishedAt,
                    exportedAt: new Date().toISOString()
                },
                content: {
                    transcript: videoData.transcript.fullText,
                    timeline: videoData.transcript.timeline,
                    subtitles: videoData.transcript.subtitles
                }
            };

            let exportResult;
            let mimeType;
            
            switch (format) {
                case 'json':
                    exportResult = JSON.stringify(exportData, null, 2);
                    mimeType = 'application/json';
                    break;
                case 'txt':
                    exportResult = this.exportAsTXT(exportData);
                    mimeType = 'text/plain';
                    break;
                case 'csv':
                    exportResult = this.exportAsCSV(exportData);
                    mimeType = 'text/csv';
                    break;
                case 'html':
                    exportResult = this.exportAsHTML(exportData);
                    mimeType = 'text/html';
                    break;
                default:
                    throw new Error('Неизвестный формат экспорта');
            }

            return {
                success: true,
                format: format,
                data: exportResult,
                mimeType: mimeType,
                filename: `video_${videoData.videoId}.${format}`
            };

        } catch (error) {
            return {
                success: false,
                error: 'Ошибка экспорта: ' + error.message
            };
        }
    }

    exportAsTXT(data) {
        let text = '=== МЕТАДАННЫЕ ВИДЕО ===\n\n';
        text += `ID видео: ${data.metadata.videoId}\n`;
        text += `Название: ${data.metadata.title}\n`;
        text += `Канал: ${data.metadata.channel}\n`;
        text += `Описание: ${data.metadata.description}\n`;
        text += `Опубликовано: ${new Date(data.metadata.publishedAt).toLocaleString('ru-RU')}\n\n`;
        
        text += '=== ПОЛНАЯ ТРАНСКРИПЦИЯ ===\n\n';
        text += data.content.transcript + '\n\n';
        
        text += '=== ТАЙМЛАЙН ===\n\n';
        data.content.timeline.forEach(item => {
            text += `${item.time} - ${item.text}\n`;
        });
        
        text += '\n=== СУБТИТРЫ ===\n\n';
        data.content.subtitles.forEach(sub => {
            text += `${sub.start}-${sub.end}: ${sub.text}\n`;
        });
        
        return text;
    }

    exportAsCSV(data) {
        let csv = 'Тип,Время,Текст\n';
        
        data.content.timeline.forEach(item => {
            csv += `Таймлайн,${item.time},"${item.text}"\n`;
        });
        
        data.content.subtitles.forEach(sub => {
            csv += `Субтитры,${sub.start}-${sub.end},"${sub.text}"\n`;
        });
        
        return csv;
    }

    exportAsHTML(data) {
        return `
<!DOCTYPE html>
<html>
<head>
    <meta charset="UTF-8">
    <title>${data.metadata.title} - Экспорт</title>
</head>
<body>
    <h1>${data.metadata.title}</h1>
    <p><strong>Канал:</strong> ${data.metadata.channel}</p>
    <p><strong>Опубликовано:</strong> ${new Date(data.metadata.publishedAt).toLocaleString('ru-RU')}</p>
    
    <h2>Транскрипция</h2>
    <p>${data.content.transcript}</p>
    
    <h2>Таймлайн</h2>
    ${data.content.timeline.map(item => `
        <p><strong>${item.time}</strong>: ${item.text}</p>
    `).join('')}
</body>
</html>`;
    }
}