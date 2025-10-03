import { exec } from 'child_process';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

export class YouTubeDownloader {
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

                console.log('🎬 Начинаем скачивание видео:', videoId);

                // Скачиваем видео
                const videoCommand = `.\\yt-dlp.exe -f "best[height<=720]/mp4" -o "${videoPath}" "${videoUrl}"`;
                
                console.log('📹 Команда видео:', videoCommand);

                exec(videoCommand, (error, stdout, stderr) => {
                    if (error) {
                        console.error('❌ Ошибка скачивания видео:', error.message);
                        resolve({
                            success: false,
                            error: 'Не удалось скачать видео: ' + error.message
                        });
                        return;
                    }
                    
                    console.log('✅ Видео успешно скачано!');
                    
                    // Скачиваем аудио
                    const audioCommand = `.\\yt-dlp.exe -f "bestaudio" -o "${audioPath}" --extract-audio --audio-format mp3 "${videoUrl}"`;
                    
                    console.log('🎵 Скачиваем аудио...');
                    
                    exec(audioCommand, (audioError, audioStdout, audioStderr) => {
                        if (audioError) {
                            console.error('❌ Ошибка скачивания аудио:', audioError.message);
                            resolve({
                                success: true,
                                videoPath: videoPath,
                                audioPath: audioPath,
                                videoId: videoId,
                                message: 'Видео скачано, но аудио не удалось'
                            });
                            return;
                        }
                        
                        console.log('✅ Аудио успешно скачано!');
                        resolve({
                            success: true,
                            videoPath: videoPath,
                            audioPath: audioPath,
                            videoId: videoId,
                            message: 'Видео и аудио успешно скачаны!'
                        });
                    });
                });

            } catch (error) {
                console.error('💥 Критическая ошибка:', error);
                resolve({
                    success: false,
                    error: error.message
                });
            }
        });
    }
}