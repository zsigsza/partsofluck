function deepCopy(orig, copies)
    copies = copies or {}
    local orig_type = type(orig)
    local copy
    if orig_type == 'table' then
        if copies[orig] then
            copy = copies[orig]
        else
            copy = {}
            copies[orig] = copy
            for orig_key, orig_value in next, orig, nil do
                copy[deepCopy(orig_key, copies)] = deepCopy(orig_value, copies)
            end
            setmetatable(copy, deepCopy(getmetatable(orig), copies))
        end
    else
        copy = orig
    end
    return copy
end

local function deepFreeze(tbl)
    if type(tbl) ~= "table" or table.isfrozen(tbl) then
        return tbl
    end
    
    for key, value in pairs(tbl) do
        if type(value) == "table" and not table.isfrozen(value) then
            tbl[key] = deepFreeze(value)
        end
    end
    
    return table.freeze(tbl)
end


return {
    deepFreeze = deepFreeze,
	deepCopy = deepCopy,
}