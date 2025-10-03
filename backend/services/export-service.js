import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

export class ExportService {
    static async exportTranscription(videoId, transcription, format = 'json') {
        try {
            const exportsDir = path.join(__dirname, '../storage/exports');
            fs.mkdirSync(exportsDir, { recursive: true });

            let filePath, content;

            switch (format) {
                case 'json':
                    filePath = path.join(exportsDir, `${videoId}_transcription.json`);
                    content = JSON.stringify(transcription, null, 2);
                    break;
                
                case 'txt':
                    filePath = path.join(exportsDir, `${videoId}_transcription.txt`);
                    content = this.formatAsText(transcription);
                    break;
                
                case 'srt':
                    filePath = path.join(exportsDir, `${videoId}_subtitles.srt`);
                    content = this.formatAsSRT(transcription.subtitles);
                    break;
                
                default:
                    throw new Error('Unsupported format');
            }

            fs.writeFileSync(filePath, content);
            return { success: true, filePath, format };
            
        } catch (error) {
            return { success: false, error: error.message };
        }
    }

    static formatAsText(transcription) {
        let text = `Транскрипция видео\n`;
        text += `==================\n\n`;
        
        text += `Таймлайн:\n`;
        transcription.timeline.forEach(item => {
            text += `${item.time} - ${item.description}\n`;
        });
        
        text += `\nТекст:\n`;
        transcription.text.forEach((line, index) => {
            text += `${index + 1}. ${line}\n`;
        });
        
        text += `\nСубтитры:\n`;
        transcription.subtitles.forEach(sub => {
            text += `${sub.start}-${sub.end}: ${sub.text}\n`;
        });
        
        return text;
    }

    static formatAsSRT(subtitles) {
        let srt = '';
        subtitles.forEach((sub, index) => {
            srt += `${index + 1}\n`;
            srt += `${sub.start} --> ${sub.end}\n`;
            srt += `${sub.text}\n\n`;
        });
        return srt;
    }

    static getAvailableExports(videoId) {
        const exportsDir = path.join(__dirname, '../storage/exports');
        const files = fs.readdirSync(exportsDir);
        return files.filter(file => file.includes(videoId));
    }
}