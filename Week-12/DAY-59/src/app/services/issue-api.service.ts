import { HttpClient, HttpParams } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { map, Observable } from 'rxjs';
import {
  CreateIssueDto,
  Issue,
  IssueDto,
  IssuePriority,
  IssueStatus,
  UpdateIssueDto,
} from '../models/issue.model';

export interface IssueFilterRequest {
  readonly q?: string;
  readonly status?: IssueStatus | 'all';
  readonly priority?: IssuePriority | 'all';
}

function mapDtoToDomain(dto: IssueDto): Issue {
  return {
    id: dto.id,
    title: dto.title,
    description: dto.description,
    status: dto.status,
    priority: dto.priority,
    category: dto.category,
    assignee: dto.assignee,
    reproductionSteps: dto.reproductionSteps,
    severityJustification: dto.severityJustification,
    comments: dto.comments.map((comment) => ({
      id: comment.id,
      author: comment.author,
      body: comment.body,
      createdAt: comment.createdAt,
    })),
    createdAt: dto.createdAt,
    updatedAt: dto.updatedAt,
  };
}

@Injectable({ providedIn: 'root' })
export class IssueApiService {
  private readonly http = inject(HttpClient);
  private readonly baseUrl = '/api/issues';

  getIssues(filters?: IssueFilterRequest): Observable<readonly Issue[]> {
    let params = new HttpParams();
    if (filters?.q) {
      params = params.set('q', filters.q);
    }
    if (filters?.status && filters.status !== 'all') {
      params = params.set('status', filters.status);
    }
    if (filters?.priority && filters.priority !== 'all') {
      params = params.set('priority', filters.priority);
    }

    return this.http
      .get<readonly IssueDto[]>(this.baseUrl, { params })
      .pipe(map((dtos) => dtos.map(mapDtoToDomain)));
  }

  getIssueById(id: string): Observable<Issue> {
    return this.http.get<IssueDto>(`${this.baseUrl}/${id}`).pipe(map(mapDtoToDomain));
  }

  createIssue(dto: CreateIssueDto): Observable<Issue> {
    return this.http.post<IssueDto>(this.baseUrl, dto).pipe(map(mapDtoToDomain));
  }

  updateIssue(id: string, dto: UpdateIssueDto): Observable<Issue> {
    return this.http.put<IssueDto>(`${this.baseUrl}/${id}`, dto).pipe(map(mapDtoToDomain));
  }

  addComment(id: string, author: string, body: string): Observable<Issue> {
    return this.http
      .post<IssueDto>(`${this.baseUrl}/${id}/comments`, { author, body })
      .pipe(map(mapDtoToDomain));
  }

  deleteIssue(id: string): Observable<void> {
    return this.http.delete<void>(`${this.baseUrl}/${id}`);
  }
}
