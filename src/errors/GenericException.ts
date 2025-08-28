import { error } from 'console';
import HttpException from './HttpException';
class GenericException extends HttpException {
  constructor(error) {
    super(
      error.extensions?.status || 500,
      error.extensions ? error.message : error.customMessage,
      error.extensions?.code || 'INTERNAL_SERVER_ERROR',
    );
  }
}

export default GenericException;
