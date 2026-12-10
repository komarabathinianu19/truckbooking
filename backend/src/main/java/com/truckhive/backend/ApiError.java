package com.truckhive.backend;
class ApiError extends RuntimeException {
 final String code;
 ApiError(String code,String message){super(message);this.code=code;}
}
