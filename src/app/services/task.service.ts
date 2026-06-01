import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

import { TaskDto, CreateTaskRequest } from '../models/task.model';

@Injectable({ providedIn: 'root' })
export class TaskService {
  private apiUrl = 'http://localhost:5240/api/Tasks';

constructor(private client: HttpClient) {}

  getTasks(): Observable<TaskDto[]> {
    return this.client.get<TaskDto[]>(this.apiUrl);
  }
//método POST para crear tareas, recibe CreateTaskRequest
  createTask(request: CreateTaskRequest): Observable<TaskDto> {
    return this.client.post<TaskDto>(this.apiUrl, request);
  }
//Marca tarea como completada
  completeTask(id: string): Observable<void> {
    return this.client.patch<void>(`${this.apiUrl}/${id}/complete`, {});
  } 
}