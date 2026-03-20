import { createClient } from '@supabase/supabase-js';

const supabaseUrl = 'https://jlpqrcnzqchegaubjnuu.supabase.co';
const supabaseKey = 'sb_publishable_leiyOY9IjvKhhhXEWE4klQ_Q1fEqUBi';

const supabase = createClient(supabaseUrl, supabaseKey);

async function discoverSchema() {
    console.log("Attempting base insert (name, category, quantity, unit) to discover schema...");
    const { data, error } = await supabase
        .from('inventory')
        .insert([{
            name: 'Schema Discovery',
            category: 'Raw Material',
            quantity: 1,
            unit: 'pcs'
        }])
        .select();

    if (error) {
        console.error("Discovery Failed:", JSON.stringify(error, null, 2));
    } else {
        console.log("Discovery Success!");
        if (data && data.length > 0) {
            console.log("Real Schema Keys:", Object.keys(data[0]));
            // Clean up
            await supabase.from('inventory').delete().eq('id', data[0].id);
        }
    }
}

discoverSchema();
