package com.truckhive.backend;
import com.fasterxml.jackson.databind.JsonNode;
import java.util.Map;
interface AadhaarProvider {
 JsonNode call(String path,Map<String,Object> body);
}
