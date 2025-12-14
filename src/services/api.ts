// src/services/api.ts
const API_ENDPOINT = 'http://192.168.1.51:3000';

export type TaskServer = {
  clientId: string;
  title: string;
  description: string;
  image?: string;
  location?: { lat: number; lng: number };
  createdAt: string;
};

// ---------- Subir tareas al servidor ----------
export const syncTaskToServer = async (task: TaskServer) => {
  try {
    const res = await fetch(`${API_ENDPOINT}/tasks`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(task),
    });

    if (!res.ok) {
      throw new Error('Error al sincronizar tarea: ' + res.status);
    }

    return true;
  } catch (err) {
    console.error(err);
    return false;
  }
};

// ---------- Traer tareas desde el servidor ----------
export const getTasksFromServer = async (): Promise<TaskServer[]> => {
  try {
    const res = await fetch(`${API_ENDPOINT}/tasks`);
    if (!res.ok) throw new Error('Error al traer tareas: ' + res.status);

    const data = await res.json();
    return data;
  } catch (err) {
    console.error(err);
    return [];
  }
};
