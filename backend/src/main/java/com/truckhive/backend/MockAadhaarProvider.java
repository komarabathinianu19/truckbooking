package com.truckhive.backend;
import com.fasterxml.jackson.databind.JsonNode;
import java.net.URI;
import java.time.Duration;
import java.util.Map;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.client.SimpleClientHttpRequestFactory;
import org.springframework.stereotype.Component;
import org.springframework.web.client.*;
@Component
class MockAadhaarProvider implements AadhaarProvider {
 private final RestClient client;
 MockAadhaarProvider(@Value("${aadhaar.url}")String url,@Value("${aadhaar.key}")String key,
 @Value("${aadhaar.connect-ms}")int connect,@Value("${aadhaar.read-ms}")int read){
  URI uri=URI.create(url); if(!("http".equals(uri.getScheme())||"https".equals(uri.getScheme()))||uri.getHost()==null)throw new IllegalStateException("Invalid provider URL");
  var factory=new SimpleClientHttpRequestFactory();factory.setConnectTimeout(Duration.ofMillis(connect));factory.setReadTimeout(Duration.ofMillis(read));
  client=RestClient.builder().baseUrl(url).requestFactory(factory).defaultHeader("X-API-Key",key).build();
 }
 public JsonNode call(String path,Map<String,Object> body){
  try{
   JsonNode result=client.post().uri("/api/v1/aadhaar/"+path).contentType(org.springframework.http.MediaType.APPLICATION_JSON).body(body).retrieve().body(JsonNode.class);
   if(result==null||!result.path("success").asBoolean(false)||!result.path("data").isObject())throw new ApiError("PROVIDER_REJECTED","Mock provider rejected the request.");
   return result.path("data");
  }catch(RestClientResponseException e){int s=e.getStatusCode().value();throw new ApiError(s==401||s==403?"PROVIDER_AUTH":s==429?"RATE_LIMITED":"PROVIDER_REJECTED","Mock provider rejected the request.");}
  catch(ResourceAccessException e){throw new ApiError("PROVIDER_UNAVAILABLE","Mock provider is unavailable.");}
 }
}
