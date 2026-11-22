// Read and validate a JSON response from fetch() before using it.
export async function readJsonResponse(response, validate) {
  if (!response.ok) {
    throw new Error(`HTTP ${response.status}`);
  }
  const type = response.headers.get("content-type") ?? "";
  if (!/^application\/(?:[\w.-]+\+)?json\b/i.test(type)) {
    throw new Error(`expected JSON, got "${type}"`);
  }
  const text = await response.text();
  let data;
  try {
    data = JSON.parse(text);
  } catch (error) {
    throw new Error(`invalid JSON: ${error.message}`);
  }
  if (validate && !validate(data)) {
    const first = validate.errors[0];
    throw new Error(`unexpected shape: ${first.instancePath || "/"} ${first.message}`);
  }
  return data;
}
