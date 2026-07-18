async function run() {
  const res = await fetch('https://a51e-8-228-18-93.ngrok-free.app/extract', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      text: 'Apple iPhone 15 Pro, price is 999 dollars. In stock. SKU: IP15P. Beautiful titanium design.',
      schema_str: JSON.stringify({ product_name: '', price: '', description: '', sku: '', availability: '' })
    })
  });
  console.log(await res.text());
}
run();
