/// <reference lib="webworker" />

addEventListener('message', ({ data }) => {
  const { allData, searchTerm, sort } = data;

  let result = [...allData];

  // 🔍 SEARCH
  if (searchTerm) {
    const term = searchTerm.toLowerCase();
    result = result.filter(item =>
      Object.values(item).some(val =>
        String(val).toLowerCase().includes(term)
      )
    );
  }

  // 🔃 SORT
  if (sort?.length) {
    const { field, dir } = sort[0];
    result.sort((a, b) => {
      const aVal = a[field];
      const bVal = b[field];
      if (aVal == null) return -1;
      if (bVal == null) return 1;
      return dir === 'asc'
        ? aVal > bVal ? 1 : -1
        : aVal < bVal ? 1 : -1;
    });
  }

  postMessage(result);
});
 