interface Pagination {
  pageNumber: number;
  pageSize: number;
  totalPages: number;
  totalItems: number;
}

class AppResponse<T = unknown> {
  public data: T;
  public message: string;
  public pagination?: Pagination;

  constructor(data: T, message: string = "Success", pagination?: Pagination) {
    this.data = data;
    this.message = message;
    if (pagination) {
      this.pagination = pagination;
    }
  }
}

export default AppResponse;
export { Pagination };
