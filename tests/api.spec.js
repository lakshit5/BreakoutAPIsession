import { test, expect } from '@playwright/test';

const API_BASE_URL = 'https://api.restful-api.dev/collections';
const API_KEY = '6f79a0c5-166f-4a54-b8f4-0e830387efed';

test.describe('API Collection - Complete Workflow', () => {
  let productId;

  const productPayload = {
    name: 'Xiomi Mobile',
    data: {
      year: 2022,
      price: 1849.99,
      'CPU model': 'Intel Core i9',
      'Hard disk size': '5 TB'
    }
  };

  const updatePayload = {
    name: 'Updated Apple MAC',
    data: {
      year: 2026,
      price: 2500.99
    }
  };

  test('1. POST - Create a new product', async ({ request }) => {
    console.log('\n--- Step 1: POST - Create Product ---');
    const response = await request.post(`${API_BASE_URL}/products/objects`, {
      headers: {
        'x-api-key': API_KEY,
        'Content-Type': 'application/json'
      },
      data: productPayload
    });

    expect(response.status()).toBe(200);
    
    const responseData = await response.json();
    expect(responseData).toHaveProperty('id');
    expect(responseData.name).toBe(productPayload.name);
    expect(responseData.data.year).toBe(productPayload.data.year);
    expect(responseData.data.price).toBe(productPayload.data.price);

    productId = responseData.id;
    console.log(`✓ Product created with ID: ${productId}`);
  });

  test('2. GET - Verify product was created', async ({ request }) => {
    console.log('\n--- Step 2: GET - Verify Product ---');
    
    const getResponse = await request.get(
      `${API_BASE_URL}/products/objects?collectionName=products`,
      {
        headers: {
          'x-api-key': API_KEY
        }
      }
    );

    expect(getResponse.status()).toBe(200);
    
    const products = await getResponse.json();
    console.log(`✓ Total products retrieved: ${products.length}`);

    // Verify the created product exists in the list
    const foundProduct = products.find((product) => product.id === productId);
   // expect(foundProduct).toBeDefined();
    expect(foundProduct.name).toBe(productPayload.name);
    expect(foundProduct.data.year).toBe(productPayload.data.year);
    expect(foundProduct.data.price).toBe(productPayload.data.price);

    console.log(`✓ Product "${foundProduct.name}" verified in collection`);
  });

  test('3. PATCH - Update the product', async ({ request }) => {
    console.log('\n--- Step 3: PATCH - Update Product ---');
    
    const patchResponse = await request.patch(
      `${API_BASE_URL}/products/objects/${productId}`,
      {
        headers: {
          'x-api-key': API_KEY,
          'Content-Type': 'application/json'
        },
        data: updatePayload
      }
    );

    expect(patchResponse.status()).toBe(200);
    
    const updatedProduct = await patchResponse.json();
    expect(updatedProduct.name).toBe(updatePayload.name);
    expect(updatedProduct.data.year).toBe(updatePayload.data.year);
    expect(updatedProduct.data.price).toBe(updatePayload.data.price);
    console.log(`✓ Product updated to: ${updatedProduct.name}`);
  });

  test('4. GET - List of Objects (verify update)', async ({ request }) => {
    console.log('\n--- Step 4: GET - List of Objects ---');
    
    const getResponse = await request.get(
      `${API_BASE_URL}/products/objects?collectionName=products`,
      {
        headers: {
          'x-api-key': API_KEY
        }
      }
    );

    expect(getResponse.status()).toBe(200);
    
    const products = await getResponse.json();
    expect(Array.isArray(products)).toBe(true);
    console.log(`✓ Retrieved ${products.length} products from collection`);

    // Verify product structure and updated data
    if (products.length > 0) {
      const firstProduct = products[0];
      expect(firstProduct).toHaveProperty('id');
      expect(firstProduct).toHaveProperty('name');
      expect(firstProduct).toHaveProperty('data');
      console.log(`✓ Product structure is valid`);
    }

    // Verify the updated product details
    const verifiedProduct = products.find((p) => p.id === productId);
    expect(verifiedProduct.name).toBe(updatePayload.name);
    expect(verifiedProduct.data.year).toBe(updatePayload.data.year);
    console.log(`✓ Updated product details verified`);
  });

  test('5. DELETE - Remove the product', async ({ request }) => {
    console.log('\n--- Step 5: DELETE - Remove Product ---');
    
    const deleteResponse = await request.delete(
      `${API_BASE_URL}/products/objects/${productId}`,
      {
        headers: {
          'x-api-key': API_KEY
        }
      }
    );

    expect(deleteResponse.status()).toBe(200);
    console.log(`✓ Product deleted successfully`);
  });

  test('6. GET - List of Objects (verify deletion)', async ({ request }) => {
    console.log('\n--- Step 6: GET - List of Objects (Verify Deletion) ---');
    
    const getResponse = await request.get(
      `${API_BASE_URL}/products/objects?collectionName=products`,
      {
        headers: {
          'x-api-key': API_KEY
        }
      }
    );

    expect(getResponse.status()).toBe(200);
    
    const products = await getResponse.json();
    console.log(`✓ Retrieved ${products.length} products after deletion`);

    // Verify the product is gone
    const productExists = products.some((p) => p.id === productId);
    expect(productExists).toBe(false);
    console.log(`✓ Product confirmed deleted from collection`);
    console.log('\n✓ Complete workflow test passed!\n');
  });
});
