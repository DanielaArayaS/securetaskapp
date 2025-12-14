import React, { useState } from 'react';
import { IonPage, IonContent, IonInput, IonButton, IonToast } from '@ionic/react';
import { useHistory } from 'react-router-dom';
import { login } from '../services/auth';

const Login: React.FC = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [toastMsg, setToastMsg] = useState('');
  const history = useHistory();
  const [loading, setLoading] = useState(false);

  const handleLogin = async () => {
    if (!email || !password) {
      setToastMsg('⚠️ Completa todos los campos');
      return;
    }

    setLoading(true);
    const user = await login(email, password);
    setLoading(false);

    if (user) {
      setToastMsg('✅ Bienvenido');
      history.push('/home');
    } else {
      setToastMsg('❌ Usuario o contraseña incorrectos');
    }
  };

  return (
    <IonPage>
      <IonContent className="ion-padding">
        <h1>Login</h1>

        <IonInput 
          placeholder="Correo" 
          value={email} 
          onIonChange={e => setEmail(e.detail.value!)} 
          type="email"
        />
        <IonInput 
          placeholder="Contraseña" 
          value={password} 
          onIonChange={e => setPassword(e.detail.value!)} 
          type="password"
        />

        <IonButton expand="block" onClick={handleLogin} disabled={loading}>
          {loading ? 'Ingresando...' : 'Ingresar'}
        </IonButton>

        <IonToast 
          isOpen={!!toastMsg} 
          message={toastMsg} 
          duration={1800} 
          onDidDismiss={() => setToastMsg('')} 
        />
      </IonContent>
    </IonPage>
  );
};

export default Login;
