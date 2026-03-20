import { createClient } from '@supabase/supabase-js';

const supabaseUrl = 'https://jlpqrcnzqchegaubjnuu.supabase.co';
const supabaseKey = 'sb_publishable_leiyOY9IjvKhhhXEWE4klQ_Q1fEqUBi';

const supabase = createClient(supabaseUrl, supabaseKey);

async function verifyColumn() {
    console.log("Attempting insert with cost_per_unit...");
    const { data, error } = await supabase
        .from('inventory')
        .insert([{
            name: 'Column Verification',
            category: 'Raw Material',
            quantity: 1,
            unit: 'pcs',
            cost_per_unit: 123.45 // This field was failing before
        }])
        .select();

    if (error) {
        console.error("Verification Failed:", JSON.stringify(error, null, 2));
    } else {
        console.log("Verification Success! Record:", data);
        // Clean up
        await supabase.from('inventory').delete().eq('id', data[0].id);
    }
}

verifyColumn();
