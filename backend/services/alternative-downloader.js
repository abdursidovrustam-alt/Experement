import { exec } from 'child_process';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

export class AlternativeDownloader {
    static async downloadVideo(videoId) {
        return new Promise((resolve) => {
            try {
                const videoUrl = `https://www.youtube.com/watch?v=${videoId}`;
                const videosDir = path.join(__dirname, '../storage/videos');
                const audioDir = path.join(__dirname, '../storage/audio');
                
                fs.mkdirSync(videosDir, { recursive: true });
                fs.mkdirSync(audioDir, { recursive: true });

                const videoPath = path.join(videosDir, `${videoId}.mp4`);
                const audioPath = path.join(audioDir, `${videoId}.mp3`);

                console.log('Скачиваем через yt-dlp:', videoId);

                // Скачиваем видео
                const command = `yt-dlp -f "best[height<=720]" -o "${videoPath}" "${videoUrl}"`;
                
                exec(command, (error, stdout, stderr) => {
                    if (error) {
                        console.error('Ошибка скачивания:', error);
                        resolve({
                            success: false,
                            error: 'Не удалось скачать видео. Попробуйте другую ссылку.'
                        });
                        return;
                    }
                    
                    console.log('Видео успешно скачано!');
                    resolve({
                        success: true,
                        videoPath: videoPath,
                        audioPath: audioPath,
                        videoId: videoId
                    });
                });

            } catch (error) {
                resolve({
                    success: false,
                    error: error.message
                });
            }
        });
    }
}