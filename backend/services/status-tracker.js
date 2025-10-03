export class StatusTracker {
    static workflows = new Map();

    static addWorkflow(videoId, workflowData) {
        this.workflows.set(videoId, {
            ...workflowData,
            status: 'processing',
            created: new Date().toISOString(),
            history: [
                {
                    status: 'processing',
                    timestamp: new Date().toISOString(),
                    message: 'Workflow запущен'
                }
            ]
        });
    }

    static updateStatus(videoId, status, message = '') {
        const workflow = this.workflows.get(videoId);
        if (workflow) {
            workflow.status = status;
            workflow.history.push({
                status,
                timestamp: new Date().toISOString(),
                message
            });
            
            if (status === 'completed' || status === 'failed') {
                workflow.completed = new Date().toISOString();
            }
        }
    }

    static getWorkflow(videoId) {
        return this.workflows.get(videoId);
    }

    static getAllWorkflows() {
        return Array.from(this.workflows.entries()).map(([videoId, data]) => ({
            videoId,
            ...data
        }));
    }
}