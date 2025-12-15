// JavaScript Example: Reading Entities
// Filterable fields: title, aim, chemical_reaction, requirements, chemicals, principle, procedure, observation_criteria, quiz_questions, setup_image_required
async function fetchExperimentEntities() {
    const response = await fetch(`https://app.base44.com/api/apps/68d2bb51ddf31e3adc7b2db9/entities/Experiment`, {
        headers: {
            'api_key': '96798f107952482abc83d458c430c010', // or use await User.me() to get the API key
            'Content-Type': 'application/json'
        }
    });
    const data = await response.json();
    console.log(data);
}

// JavaScript Example: Updating an Entity
// Filterable fields: title, aim, chemical_reaction, requirements, chemicals, principle, procedure, observation_criteria, quiz_questions, setup_image_required
async function updateExperimentEntity(entityId, updateData) {
    const response = await fetch(`https://app.base44.com/api/apps/68d2bb51ddf31e3adc7b2db9/entities/Experiment/${entityId}`, {
        method: 'PUT',
        headers: {
            'api_key': '96798f107952482abc83d458c430c010', // or use await User.me() to get the API key
            'Content-Type': 'application/json'
        },
        body: JSON.stringify(updateData)
    });
    const data = await response.json();
    console.log(data);
}// JavaScript source code
