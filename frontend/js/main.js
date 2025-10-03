// Функции для работы с транскрипцией
function showTranscription(data) {
    // Показываем секцию транскрипции
    document.getElementById('transcriptionSection').classList.remove('hidden');
    
    // Здесь будет код для заполнения транскрипции, текста и субтитров
    console.log('Показываем транскрипцию:', data);
}

function generateTranscription() {
    alert('Генерация транскрипции...');
    // Здесь будет вызов API для генерации транскрипции
}

function exportText() {
    alert('Экспорт текста...');
    // Здесь будет экспорт текста
}

function nextStep() {
    alert('Переход к следующему шагу...');
    // Следующий шаг обработки
}

// Обновляем processVideo чтобы показывать транскрипцию
async function processVideo() {
    const url = document.getElementById('youtubeUrl').value;
    const videoId = extractYouTubeId(url);
    
    if (!videoId) {
        alert('Неверная ссылка YouTube');
        return;
    }

    try {
        const response = await fetch('/api/video/process', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({ videoUrl: url, videoId: videoId })
        });

        const result = await response.json();
        
        if (result.success) {
            alert('Видео принято в обработку!');
            // ПОКАЗЫВАЕМ ТРАНСКРИПЦИЮ
            showTranscription(result.data);
        } else {
            alert('Ошибка: ' + result.error);
        }
    } catch (error) {
        alert('Ошибка соединения: ' + error.message);
    }
}