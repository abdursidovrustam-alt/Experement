export class N8nIntegration {
    static async sendToWorkflow(data) {
        try {
            const n8nUrl = 'http://localhost:5678/webhook/video-submitted';
            
            console.log('📤 Отправляем данные в n8n:', data.videoId);
            
            const response = await fetch(n8nUrl, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    ...data,
                    timestamp: new Date().toISOString(),
                    source: 'video_automation_app'
                })
            });

            if (response.ok) {
                const result = await response.json();
                console.log('✅ n8n принял данные, workflow ID:', result.workflowRunId);
                return {
                    success: true,
                    workflowId: result.workflowRunId || `n8n_${Date.now()}`
                };
            } else {
                throw new Error(`HTTP ${response.status}: ${response.statusText}`);
            }
        } catch (error) {
            console.log('🔄 n8n недоступен, работаем локально:', error.message);
            return {
                success: true,
                workflowId: 'local_' + Date.now().toString(),
                note: 'n8n не доступен'
            };
        }
    }

    static async testConnection() {
        try {
            const response = await fetch('http://localhost:5678/healthz');
            return response.ok;
        } catch (error) {
            return false;
        }
    }
}