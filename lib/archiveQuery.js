function setQueryParam(currentQuery, name, value) {
  const query = { ...currentQuery };
  const clearAllFilter = name !== "q" && value === "all";
  const clearGridView = name === "view" && value === "grid";

  if (clearAllFilter || value === "" || clearGridView) {
    delete query[name];
  } else {
    query[name] = value;
  }

  return query;
}

module.exports = { setQueryParam };
