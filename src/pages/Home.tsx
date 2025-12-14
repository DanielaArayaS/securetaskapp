import React, { useState, useEffect } from 'react';
import { 
  IonContent, IonPage, IonInput, IonButton, IonList, IonItem, IonLabel, IonImg, IonToast, IonIcon 
} from '@ionic/react';

import { Camera, CameraResultType, CameraSource } from '@capacitor/camera';
import { Geolocation } from '@capacitor/geolocation';
import { cloudUploadOutline, downloadOutline } from 'ionicons/icons';

import { syncTaskToServer, getTasksFromServer, TaskServer } from '../services/api';
import { encryptData, decryptData } from '../services/crypto';

type Task = {
  id: string;
  title: string;
  description: string;
  image?: string;                   
  location?: { lat: number; lng: number };
  createdAt: string;
  synced?: boolean;
};

const Home: React.FC = () => {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [image, setImage] = useState<string | undefined>();
  const [location, setLocation] = useState<{ lat: number; lng: number } | undefined>();
  const [toastMsg, setToastMsg] = useState('');

  useEffect(() => {
    const saved = localStorage.getItem('tasks');
    if (saved) {
      const decrypted = decryptData(saved);
      if (decrypted) setTasks(decrypted);
    }
  }, []);

  useEffect(() => {
    localStorage.setItem('tasks', encryptData(tasks));
  }, [tasks]);

  const takePhoto = async () => {
    try {
      const photo = await Camera.getPhoto({
        quality: 70,
        resultType: CameraResultType.DataUrl,
        source: CameraSource.Camera,
      });
      setImage(photo.dataUrl);
      setToastMsg('📸 Foto tomada');
    } catch {
      setToastMsg('No se pudo tomar la foto');
    }
  };

  const getLocation = async () => {
    try {
      const pos = await Geolocation.getCurrentPosition();
      setLocation({ lat: pos.coords.latitude, lng: pos.coords.longitude });
      setToastMsg('📍 Ubicación obtenida');
    } catch {
      setToastMsg('No se pudo obtener la ubicación');
    }
  };

  const addTask = () => {
    if (title.trim() === '') { 
      setToastMsg('⚠️ Título requerido'); 
      return; 
    }

    const newTask: Task = {
      id: Date.now().toString(),
      title,
      description,
      image,
      location,
      createdAt: new Date().toISOString(),
      synced: false
    };

    setTasks(prev => [...prev, newTask]);
    setTitle('');
    setDescription('');
    setImage(undefined);
    setLocation(undefined);
    setToastMsg('✅ Tarea agregada');
  };

  const removeTask = (id: string) => {
    setTasks(prev => prev.filter(task => task.id !== id));
    setToastMsg('🗑️ Tarea eliminada');
  };

  const syncTasks = async () => {
    const unsynced = tasks.filter(t => !t.synced);
    if (unsynced.length === 0) {
      setToastMsg('No hay tareas por sincronizar');
      return;
    }

    try {
      for (const t of unsynced) {
        const body: TaskServer = {
          clientId: t.id,
          title: t.title,
          description: t.description,
          image: t.image,
          location: t.location,
          createdAt: t.createdAt
        };

        const success = await syncTaskToServer(body);
        if (success) {
          setTasks(prev => prev.map(x => x.id === t.id ? { ...x, synced: true } : x));
        }
      }
      setToastMsg('📡 Sincronización finalizada');
    } catch (error) {
      console.error('Error sincronizando tareas:', error);
      setToastMsg('⚠️ Error al sincronizar. Intenta más tarde.');
    }
  };

  const importTasks = async () => {
    try {
      const imported = await getTasksFromServer();
      let merged = [...tasks];

      imported.forEach(d => {
        if (!merged.some(t => t.id === d.clientId)) {
          merged.push({
            id: d.clientId,
            title: d.title,
            description: d.description,
            image: d.image,
            location: d.location,
            createdAt: d.createdAt,
            synced: true
          });
        }
      });

      setTasks(merged);
      setToastMsg('📥 Tareas importadas desde servidor');
    } catch (error) {
      console.error('Error importando tareas:', error);
      setToastMsg('⚠️ Error al importar tareas. Intenta más tarde.');
    }
  };

  return (
    <IonPage>
      <IonContent className="ion-padding">
        <h1>Lista de Tareas</h1>

        <IonInput placeholder="Título" value={title} onIonChange={e => setTitle(e.detail.value!)} data-testid="title-input"/>
        <IonInput placeholder="Descripción" value={description} onIonChange={e => setDescription(e.detail.value!)} data-testid="desc-input"/>

        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginTop: 8 }}>
          <IonButton onClick={takePhoto} color="medium" data-testid="btn-photo">📸 Foto</IonButton>
          <IonButton onClick={getLocation} color="medium" data-testid="btn-location">📍 Ubicación</IonButton>
          <IonButton onClick={addTask} color="primary" data-testid="btn-add"><IonIcon icon={cloudUploadOutline} /> Agregar</IonButton>
          <IonButton onClick={syncTasks} color="primary" data-testid="btn-sync"><IonIcon icon={cloudUploadOutline} /> Sincronizar</IonButton>
          <IonButton onClick={importTasks} color="tertiary" data-testid="btn-import"><IonIcon icon={downloadOutline} /> Importar</IonButton>
        </div>

        <IonList>
          {tasks.map(task => (
            <IonItem key={task.id} data-testid={`task-${task.id}`}>
              <IonLabel>
                <h2>{task.title}</h2>
                <p>{task.description}</p>
                {task.image && <IonImg src={task.image} style={{ maxWidth: 120, marginTop: 6 }} />}
                {task.location && <small>📍 {task.location.lat.toFixed(5)}, {task.location.lng.toFixed(5)}</small>}
                <p>Estado: {task.synced ? '✔️ Sincronizada' : '⏳ Pendiente'}</p>
                <small>{new Date(task.createdAt).toLocaleString()}</small>
              </IonLabel>
              <IonButton color="danger" onClick={() => removeTask(task.id)} data-testid={`btn-delete-${task.id}`}>Eliminar</IonButton>
            </IonItem>
          ))}
        </IonList>

        <IonToast 
          isOpen={!!toastMsg} 
          message={toastMsg} 
          duration={1800} 
          onDidDismiss={() => setToastMsg('')} 
          data-testid="toast"
        />
      </IonContent>
    </IonPage>
  );
};

export default Home;
