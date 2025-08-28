import HttpException from './HttpException';
class NotFoundException extends HttpException {
  constructor(message?: string, _code?: string) {
    super(404, message || 'Not Found', 'NOT_FOUND');
  }
}

export default NotFoundException;
