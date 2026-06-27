import { NextResponse } from 'next/server';
import type { DomainError } from './types';

export function toHttpError(error: DomainError): NextResponse {
  switch (error.kind) {
    case 'Unauthorized':
      return NextResponse.json({ error: error.message }, { status: 401 });
    case 'Forbidden':
      return NextResponse.json({ error: error.message }, { status: 403 });
    case 'ValidationFailed':
      return NextResponse.json({ error: error.message }, { status: 400 });
    case 'NotFound':
      return NextResponse.json({ error: error.message }, { status: 404 });
    case 'Conflict':
      return NextResponse.json({ error: error.message }, { status: 409 });
    case 'PersistenceError':
      return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
