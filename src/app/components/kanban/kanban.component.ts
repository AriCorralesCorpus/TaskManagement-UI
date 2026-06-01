import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { DragDropModule, CdkDragDrop, moveItemInArray, transferArrayItem } from '@angular/cdk/drag-drop';
import { MatCardModule } from '@angular/material/card';
import { MatIconModule } from '@angular/material/icon';
import { TaskDto } from '../../models/task.model';
import { TaskService } from '../../services/task.service';
import { FormsModule } from '@angular/forms';

@Component({
  selector: 'app-kanban',
  standalone: true,
  imports: [CommonModule, DragDropModule, MatCardModule, MatIconModule, FormsModule],
  templateUrl: './kanban.component.html',
  styleUrls: ['./kanban.component.scss']
})
export class KanbanComponent implements OnInit {
  todo: TaskDto[] = [];
  done: TaskDto[] = [];
//controla si el modal está visible
showModal = false;
//variables conectadas con el formulario aqui se guarda temporalmente lo que escribe el usuario
title = '';
description = '';
//evita doble clic mientras se guarda
isSaving = false;
//menssaje de éxito y error para el usuario
successMessage = '';
errorMessage = '';

  constructor(private taskService: TaskService) {}

  ngOnInit(): void {
    this.loadTasks();
  }

  loadTasks() {
    this.taskService.getTasks().subscribe({
      next: (tasks) => {
        this.todo = tasks.filter(t => !t.isCompleted);
        this.done = tasks.filter(t => t.isCompleted);
      },
      error: (err) => console.error('Error al cargar tareas', err)
    });
  }
//abre el cuadro de diálogo
  openModal() {
    this.showModal = true;
  }
//cierra el modal y limpis el formulario
  closeModal() {

    this.showModal = false;
//se limpian inputs para evitar datos viejos
    this.title = '';
    this.description = '';
//se limpian mensajes
    this.successMessage = '';
    this.errorMessage = '';
//reinicia estado de guardado
    this.isSaving = false;
  }
//metodo para crear nueva tarea
  createTask() {
//limpia mensajes nateriores
    this.successMessage = '';
    this.errorMessage = '';
//validación: evita enviar título vacio
    if (!this.title.trim()) {
      this.errorMessage = 'El título es obligatorio';
      return;
    }
//validación: evita enviar descripción vacía
    if (!this.description.trim()) {
      this.errorMessage = 'La descripción es obligatoria';
      return;
    }
//evita múltiples clics
    if (this.isSaving) return;
//se bloquea el boton mientras guarda
    this.isSaving = true;
//Objeto que cumple con CreateTaskRequest
    const request = {
      title: this.title,
      description: this.description
    };
//Uso del método POST del servicio
    this.taskService.createTask(request).subscribe({
//Se ejecuta si el backend responde correctamente
      next: (task) => {
//Agrega la nueva tarea directamente al tablero
        this.todo.push(task);
//Mensaje visual de éxito
        this.successMessage = 'Tarea creada correctamente';
//Habilita nuevamente el botón
        this.isSaving = false;
//Cierra modal automáticamente después de 1.2 segundos
        setTimeout(() => {
          this.closeModal();
        }, 1200);
      },

      error: (err) => {

        console.error(err);

        this.errorMessage = 'Error al crear tarea';

        this.isSaving = false;
      }
    });
  }

  drop(event: CdkDragDrop<TaskDto[]>) {
    if (event.previousContainer === event.container) {
      // Movimiento dentro de la misma columna
      moveItemInArray(event.container.data, event.previousIndex, event.currentIndex);
    } else {
      // Movimiento entre columnas (Cambio de estado)
      const task = event.previousContainer.data[event.previousIndex];

      // Llamada al Backend para persistir el cambio
      this.taskService.completeTask(task.id).subscribe({
        next: () => {
          transferArrayItem(
            event.previousContainer.data,
            event.container.data,
            event.previousIndex,
            event.currentIndex
          );
        },
        error: (err) => console.error('No se pudo actualizar la tarea', err)
      });
    }
  }
}