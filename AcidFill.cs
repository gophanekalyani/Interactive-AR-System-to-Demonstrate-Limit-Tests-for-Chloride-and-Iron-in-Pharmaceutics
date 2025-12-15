using UnityEngine;
using System.Collections;

public class AcidFill : MonoBehaviour
{
    [Tooltip("Child transform representing the liquid inside the test tube")]
    public Transform liquidTransform;   // Drag the Liquid (Cylinder) child here
    public float fillDuration = 1.2f;   // Time in seconds for filling
    public float targetYScale = 1.0f;   // Final Y scale when full

    private bool isFilling = false;

    void Start()
    {
        // Start with empty tube (liquid scale Y = 0)
        if (liquidTransform != null)
        {
            Vector3 s = liquidTransform.localScale;
            liquidTransform.localScale = new Vector3(s.x, 0f, s.z);
        }
    }

    public void AddAcid()
    {
        // Trigger filling animation if not already filling
        if (!isFilling && liquidTransform != null)
            StartCoroutine(FillRoutine());
    }

    private IEnumerator FillRoutine()
    {
        isFilling = true;

        Vector3 start = new Vector3(liquidTransform.localScale.x, 0f, liquidTransform.localScale.z);
        Vector3 end = new Vector3(start.x, targetYScale, start.z);

        float elapsed = 0f;

        while (elapsed < fillDuration)
        {
            float t = Mathf.SmoothStep(0f, 1f, elapsed / fillDuration);
            liquidTransform.localScale = Vector3.Lerp(start, end, t);
            elapsed += Time.deltaTime;
            yield return null;
        }

        // Ensure final scale is exact
        liquidTransform.localScale = end;
        isFilling = false;
    }
}
