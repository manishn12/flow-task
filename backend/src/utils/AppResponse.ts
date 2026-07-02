interface Pagination {
  pageNumber: number;
  pageSize: number;
  totalPages: number;
  totalItems: number;
}

class AppResponse<T = unknown> {
  public data: T;
  public message: string;
  public error_message?: T;
  public pagination?: Pagination;

  constructor(message: string = "Success", data: T = [] as unknown as T, pagination?: Pagination) {
    const isError = message.toLowerCase().includes("error") || message.toLowerCase().includes("failed");
    if (isError) {
      this.message = message;
      this.error_message = data;
      this.data = [] as unknown as T;
      return;
    }
    this.data = data
    this.message = message;
    if (pagination) {
      this.pagination = pagination;
    }
  }
}

export default AppResponse;
export { Pagination };
