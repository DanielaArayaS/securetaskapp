import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import Home from '../Home';

const ionChange = (element: HTMLElement, value: string) => {
  fireEvent(
    element,
    new CustomEvent('ionChange', {
      detail: { value },
    })
  );
};

describe('Home.tsx - Fase 6 Pruebas', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  test('Renderiza la pantalla principal', () => {
    render(<Home />);
    expect(screen.getByText('Lista de Tareas')).toBeInTheDocument();
  });

  test('Agregar tarea', async () => {
    render(<Home />);

    ionChange(screen.getByTestId('title-input'), 'Tarea prueba');
    ionChange(screen.getByTestId('desc-input'), 'Descripción prueba');

    fireEvent.click(screen.getByTestId('btn-add'));

    await waitFor(() => {
      expect(screen.getByText('Tarea prueba')).toBeInTheDocument();
      expect(screen.getByText('Descripción prueba')).toBeInTheDocument();
    });
  });

  test('Eliminar tarea', async () => {
    render(<Home />);

    ionChange(screen.getByTestId('title-input'), 'Tarea a eliminar');
    ionChange(screen.getByTestId('desc-input'), 'Descripción eliminar');

    fireEvent.click(screen.getByTestId('btn-add'));

    await waitFor(() =>
      expect(screen.getByText('Tarea a eliminar')).toBeInTheDocument()
    );

    fireEvent.click(screen.getByText('Eliminar'));

    await waitFor(() =>
      expect(
        screen.queryByText('Tarea a eliminar')
      ).not.toBeInTheDocument()
    );
  });

  test('Guardar y cargar tareas desde localStorage', async () => {
    const { unmount } = render(<Home />);

    ionChange(screen.getByTestId('title-input'), 'Tarea local');
    ionChange(screen.getByTestId('desc-input'), 'Descripción local');

    fireEvent.click(screen.getByTestId('btn-add'));

    await waitFor(() =>
      expect(screen.getByText('Tarea local')).toBeInTheDocument()
    );

    unmount();
    render(<Home />);

    await waitFor(() => {
      expect(screen.getByText('Tarea local')).toBeInTheDocument();
      expect(screen.getByText('Descripción local')).toBeInTheDocument();
    });
  });
});
