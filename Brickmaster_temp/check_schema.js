import { createClient } from '@supabase/supabase-js';

const supabaseUrl = 'https://jlpqrcnzqchegaubjnuu.supabase.co';
const supabaseKey = 'sb_publishable_leiyOY9IjvKhhhXEWE4klQ_Q1fEqUBi';

const supabase = createClient(supabaseUrl, supabaseKey);

async function checkSchema() {
    console.log("Fetching one item...");
    const { data, error } = await supabase
        .from('inventory')
        .select('*')
        .limit(1);

    if (error) {
        console.error("Error:", JSON.stringify(error, null, 2));
    } else {
        if (data && data.length > 0) {
            console.log("Schema Keys:", Object.keys(data[0]));
        } else {
            console.log("No items found. Cannot infer schema from select.");
        }
    }
}

checkSchema();
